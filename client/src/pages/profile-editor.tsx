import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import LinkModal from "@/components/LinkModal";
import ProfileCard from "@/components/ProfileCard";
import { Link, useLocation } from "wouter";
import { 
  Plus, 
  Save, 
  Eye, 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Upload,
  Crown
} from "lucide-react";

export default function ProfileEditor() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [profileData, setProfileData] = useState({
    username: "",
    bio: "",
    profileImageUrl: "",
  });

  const { data: links, isLoading: linksLoading } = useQuery({
    queryKey: ["/api/links"],
    enabled: isAuthenticated,
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Initialize profile data when user loads
  useEffect(() => {
    if (user) {
      setProfileData({
        username: user.username || "",
        bio: user.bio || "",
        profileImageUrl: user.profileImageUrl || "",
      });
    }
  }, [user]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("PUT", "/api/profile", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Profile updated",
        description: "Your profile has been saved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error updating profile",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteLinkMutation = useMutation({
    mutationFn: async (linkId: string) => {
      await apiRequest("DELETE", `/api/links/${linkId}`);
    },
    onSuccess: () => {
      toast({
        title: "Link deleted",
        description: "Your link has been removed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/links"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error deleting link",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSaveProfile = () => {
    updateProfileMutation.mutate(profileData);
  };

  const handleDeleteLink = (linkId: string) => {
    if (confirm("Are you sure you want to delete this link?")) {
      deleteLinkMutation.mutate(linkId);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("avatar", file);

    try {
      const response = await fetch("/api/upload-avatar", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to upload image");
      }

      const result = await response.json();
      setProfileData(prev => ({ ...prev, profileImageUrl: result.avatarUrl }));
      
      toast({
        title: "Image uploaded",
        description: "Your profile image has been updated.",
      });
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload image. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" asChild data-testid="button-back-home">
                <Link href="/">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Link>
              </Button>
              <h1 className="text-xl font-semibold">Edit Profile</h1>
            </div>
            
            <div className="flex items-center space-x-3">
              {user.username && (
                <Button variant="outline" asChild data-testid="button-preview-profile">
                  <Link href={`/${user.username}`}>
                    <Eye className="h-4 w-4 mr-2" />
                    Preview
                  </Link>
                </Button>
              )}
              <Button 
                onClick={handleSaveProfile}
                disabled={updateProfileMutation.isPending}
                data-testid="button-save-profile"
              >
                <Save className="h-4 w-4 mr-2" />
                {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Editor Panel */}
          <div className="space-y-6">
            {/* Profile Photo Section */}
            <Card>
              <CardHeader>
                <CardTitle>Profile Photo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-4">
                  <Avatar className="w-20 h-20">
                    <AvatarImage src={profileData.profileImageUrl || ""} alt="Profile" />
                    <AvatarFallback>
                      {profileData.username?.[0]?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <Label htmlFor="avatar-upload" className="cursor-pointer">
                      <Button asChild data-testid="button-upload-photo">
                        <span>
                          <Upload className="h-4 w-4 mr-2" />
                          Upload Photo
                        </span>
                      </Button>
                    </Label>
                    <Input
                      id="avatar-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                    <p className="text-sm text-muted-foreground mt-2">
                      JPG, PNG or GIF. Max size 2MB.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Profile Info */}
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    placeholder="@yourhandle"
                    value={profileData.username}
                    onChange={(e) => setProfileData(prev => ({ ...prev, username: e.target.value }))}
                    data-testid="input-username"
                  />
                </div>
                <div>
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    placeholder="Tell people about yourself..."
                    value={profileData.bio}
                    onChange={(e) => setProfileData(prev => ({ ...prev, bio: e.target.value }))}
                    rows={3}
                    data-testid="textarea-bio"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Premium Customization */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Customization</CardTitle>
                  {!user.isPremium && (
                    <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black">
                      ⭐ Premium
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {user.isPremium ? (
                  <div className="space-y-4">
                    <div>
                      <Label>Background Theme</Label>
                      <div className="grid grid-cols-4 gap-2 mt-2">
                        <button className="w-full h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg border-2 border-transparent hover:border-primary"></button>
                        <button className="w-full h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg border-2 border-transparent hover:border-primary"></button>
                        <button className="w-full h-12 bg-gradient-to-r from-green-500 to-teal-500 rounded-lg border-2 border-transparent hover:border-primary"></button>
                        <button className="w-full h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg border-2 border-transparent hover:border-primary"></button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Crown className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="font-semibold mb-2">Unlock Premium Features</h3>
                    <p className="text-muted-foreground mb-4">
                      Get custom themes, gradients, and more with Premium
                    </p>
                    <Button asChild data-testid="button-upgrade-premium">
                      <Link href="/subscribe">Upgrade to Premium</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Links Management */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Your Links</CardTitle>
                  <Button 
                    onClick={() => setShowLinkModal(true)}
                    data-testid="button-add-link"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Link
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {linksLoading ? (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-12 bg-muted rounded-lg"></div>
                      </div>
                    ))}
                  </div>
                ) : links && links.length > 0 ? (
                  <div className="space-y-3">
                    {links.map((link: any) => (
                      <div
                        key={link.id}
                        className="flex items-center justify-between p-3 bg-secondary/20 rounded-lg"
                        data-testid={`link-item-${link.platform}`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                            <span className="text-primary text-sm font-semibold">
                              {link.platform.slice(0, 2).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium">{link.title}</p>
                            <p className="text-sm text-muted-foreground">{link.category}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button size="sm" variant="ghost" data-testid={`button-edit-link-${link.platform}`}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => handleDeleteLink(link.id)}
                            data-testid={`button-delete-link-${link.platform}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Plus className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="font-semibold mb-2">No links yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Add your first link to get started
                    </p>
                    <Button 
                      onClick={() => setShowLinkModal(true)}
                      data-testid="button-add-first-link"
                    >
                      Add Your First Link
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Preview Panel */}
          <div className="lg:sticky lg:top-8">
            <Card>
              <CardHeader>
                <CardTitle>Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-background border border-border rounded-lg p-6">
                  <ProfileCard
                    user={{
                      ...user,
                      username: profileData.username || user.username,
                      bio: profileData.bio || user.bio,
                      profileImageUrl: profileData.profileImageUrl || user.profileImageUrl,
                    }}
                    links={links || []}
                    size="large"
                    showLinks={true}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <LinkModal 
        open={showLinkModal} 
        onOpenChange={setShowLinkModal} 
      />
    </div>
  );
}
