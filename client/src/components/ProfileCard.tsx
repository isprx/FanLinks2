import { User, Link } from "@shared/schema";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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

interface ProfileCardProps {
  user: User;
  links: Link[];
  size?: "small" | "large";
  showLinks?: boolean;
}

const platformIcons: Record<string, any> = {
  instagram: SiInstagram,
  youtube: SiYoutube,
  tiktok: SiTiktok,
  facebook: SiFacebook,
  website: Globe,
  paypal: SiPaypal,
  revolut: CreditCard,
  donation: DollarSign,
  telegram: SiTelegram,
  whatsapp: SiWhatsapp,
  email: Mail,
};

const platformColors: Record<string, string> = {
  instagram: "from-purple-500 to-pink-500",
  youtube: "from-red-500 to-red-600",
  tiktok: "from-gray-800 to-gray-900",
  facebook: "from-blue-600 to-blue-700",
  website: "from-blue-400 to-blue-600",
  paypal: "from-blue-500 to-indigo-600",
  revolut: "from-purple-500 to-purple-600",
  donation: "from-green-500 to-green-600",
  telegram: "from-blue-400 to-blue-500",
  whatsapp: "from-green-500 to-green-600",
  email: "from-gray-500 to-gray-600",
};

export default function ProfileCard({ user, links, size = "large", showLinks = true }: ProfileCardProps) {
  const handleLinkClick = async (link: Link) => {
    try {
      // Record click analytics
      await fetch(`/api/links/${link.id}/click`, {
        method: "POST",
      });
      
      // Open link in new tab
      window.open(link.url, "_blank");
    } catch (error) {
      console.error("Error recording link click:", error);
      // Still open the link even if analytics fail
      window.open(link.url, "_blank");
    }
  };

  if (size === "small") {
    return (
      <Card className="hover:border-primary/50 transition-colors cursor-pointer" data-testid={`card-profile-${user.username}`}>
        <CardContent className="p-4 text-center">
          <Avatar className="w-16 h-16 mx-auto mb-3">
            <AvatarImage src={user.profileImageUrl || ""} alt={user.username || ""} />
            <AvatarFallback>{user.username?.[0]?.toUpperCase() || "U"}</AvatarFallback>
          </Avatar>
          <h4 className="font-semibold text-sm mb-1" data-testid={`text-username-${user.username}`}>
            @{user.username}
          </h4>
          <p className="text-xs text-muted-foreground" data-testid={`text-bio-${user.username}`}>
            {user.bio || "Creator"}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`${user.isPremium ? 'premium-card' : ''} transition-all duration-300`} data-testid={`card-profile-large-${user.username}`}>
      <CardContent className="p-6 text-center">
        <div className={`${user.isPremium ? 'premium-avatar' : ''} w-24 h-24 mx-auto mb-4 relative`}>
          <Avatar className="w-full h-full">
            <AvatarImage src={user.profileImageUrl || ""} alt={user.username || ""} />
            <AvatarFallback className="text-2xl">
              {user.username?.[0]?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
        </div>
        
        <h3 className="text-xl font-bold mb-1" data-testid={`text-username-large-${user.username}`}>
          @{user.username}
        </h3>
        
        <p className="text-muted-foreground mb-4" data-testid={`text-bio-large-${user.username}`}>
          {user.bio || "Welcome to my links!"}
        </p>
        
        {user.isPremium && (
          <div className="flex items-center justify-center mb-4">
            <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-semibold" data-testid="badge-premium">
              ⭐ Premium
            </Badge>
          </div>
        )}

        {showLinks && links.length > 0 && (
          <div className="space-y-3">
            {links.slice(0, 6).map((link) => {
              const Icon = platformIcons[link.platform] || Globe;
              const colorClass = platformColors[link.platform] || "from-gray-500 to-gray-600";
              
              return (
                <Button
                  key={link.id}
                  className={`w-full bg-gradient-to-r ${colorClass} text-white hover:scale-105 transition-transform`}
                  onClick={() => handleLinkClick(link)}
                  data-testid={`button-link-${link.platform}`}
                >
                  <Icon className="mr-2 h-4 w-4" />
                  {link.title}
                </Button>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
