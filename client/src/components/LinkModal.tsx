import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { 
  SiInstagram, 
  SiYoutube, 
  SiTiktok, 
  SiFacebook, 
  SiPaypal,
  SiTelegram,
  SiWhatsapp
} from "react-icons/si";
import { Globe, CreditCard, DollarSign, Mail } from "lucide-react";

const linkSchema = z.object({
  title: z.string().min(1, "Title is required"),
  url: z.string().url("Please enter a valid URL"),
  category: z.enum(["social", "payment", "contact"]),
  platform: z.string().min(1, "Platform is required"),
});

type LinkFormData = z.infer<typeof linkSchema>;

interface LinkModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const platformData = {
  social: [
    { id: "instagram", name: "Instagram", icon: SiInstagram, color: "text-pink-500" },
    { id: "youtube", name: "YouTube", icon: SiYoutube, color: "text-red-500" },
    { id: "tiktok", name: "TikTok", icon: SiTiktok, color: "text-black dark:text-white" },
    { id: "facebook", name: "Facebook", icon: SiFacebook, color: "text-blue-600" },
    { id: "website", name: "Website", icon: Globe, color: "text-blue-500" },
  ],
  payment: [
    { id: "paypal", name: "PayPal", icon: SiPaypal, color: "text-blue-600" },
    { id: "revolut", name: "Revolut", icon: CreditCard, color: "text-purple-600" },
    { id: "donation", name: "Donation Link", icon: DollarSign, color: "text-green-600" },
  ],
  contact: [
    { id: "telegram", name: "Telegram", icon: SiTelegram, color: "text-blue-500" },
    { id: "whatsapp", name: "WhatsApp", icon: SiWhatsapp, color: "text-green-500" },
    { id: "email", name: "Email", icon: Mail, color: "text-gray-500" },
  ],
};

export default function LinkModal({ open, onOpenChange }: LinkModalProps) {
  const [step, setStep] = useState<"category" | "platform" | "form">("category");
  const [selectedCategory, setSelectedCategory] = useState<"social" | "payment" | "contact" | null>(null);
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<LinkFormData>({
    resolver: zodResolver(linkSchema),
    defaultValues: {
      title: "",
      url: "",
      category: "social",
      platform: "",
    },
  });

  const createLinkMutation = useMutation({
    mutationFn: async (data: LinkFormData) => {
      const response = await apiRequest("POST", "/api/links", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Link added successfully",
        description: "Your new link has been added to your profile.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/links"] });
      handleClose();
    },
    onError: (error) => {
      toast({
        title: "Error adding link",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleClose = () => {
    onOpenChange(false);
    setStep("category");
    setSelectedCategory(null);
    setSelectedPlatform(null);
    form.reset();
  };

  const handleCategorySelect = (category: "social" | "payment" | "contact") => {
    setSelectedCategory(category);
    setStep("platform");
  };

  const handlePlatformSelect = (platform: string) => {
    setSelectedPlatform(platform);
    const platformInfo = platformData[selectedCategory!].find(p => p.id === platform);
    form.setValue("category", selectedCategory!);
    form.setValue("platform", platform);
    form.setValue("title", platformInfo?.name || "");
    setStep("form");
  };

  const onSubmit = (data: LinkFormData) => {
    createLinkMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="modal-add-link">
        <DialogHeader>
          <DialogTitle>Add New Link</DialogTitle>
        </DialogHeader>

        {step === "category" && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Choose a category for your link</p>
            <div className="grid grid-cols-3 gap-3">
              <Button
                variant="outline"
                className="h-20 flex-col space-y-2"
                onClick={() => handleCategorySelect("social")}
                data-testid="button-category-social"
              >
                <Globe className="h-6 w-6 text-blue-500" />
                <span className="text-sm">Social Links</span>
              </Button>
              <Button
                variant="outline"
                className="h-20 flex-col space-y-2"
                onClick={() => handleCategorySelect("payment")}
                data-testid="button-category-payment"
              >
                <CreditCard className="h-6 w-6 text-green-500" />
                <span className="text-sm">Payment</span>
              </Button>
              <Button
                variant="outline"
                className="h-20 flex-col space-y-2"
                onClick={() => handleCategorySelect("contact")}
                data-testid="button-category-contact"
              >
                <Mail className="h-6 w-6 text-purple-500" />
                <span className="text-sm">Contact</span>
              </Button>
            </div>
          </div>
        )}

        {step === "platform" && selectedCategory && (
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setStep("category")}
                data-testid="button-back-to-category"
              >
                ← Back
              </Button>
              <h3 className="font-medium">Choose {selectedCategory} platform</h3>
            </div>
            <div className="space-y-2">
              {platformData[selectedCategory].map((platform) => {
                const Icon = platform.icon;
                return (
                  <Button
                    key={platform.id}
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => handlePlatformSelect(platform.id)}
                    data-testid={`button-platform-${platform.id}`}
                  >
                    <Icon className={`h-5 w-5 mr-3 ${platform.color}`} />
                    {platform.name}
                  </Button>
                );
              })}
            </div>
          </div>
        )}

        {step === "form" && (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setStep("platform")}
                  data-testid="button-back-to-platform"
                >
                  ← Back
                </Button>
                <h3 className="font-medium">Link details</h3>
              </div>

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Link Title</FormLabel>
                    <FormControl>
                      <Input placeholder="My Instagram" {...field} data-testid="input-link-title" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL</FormLabel>
                    <FormControl>
                      <Input placeholder="https://instagram.com/username" {...field} data-testid="input-link-url" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={handleClose}
                  data-testid="button-cancel-link"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500"
                  disabled={createLinkMutation.isPending}
                  data-testid="button-save-link"
                >
                  {createLinkMutation.isPending ? "Adding..." : "Add Link"}
                </Button>
              </div>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
