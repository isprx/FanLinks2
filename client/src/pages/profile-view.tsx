import { useEffect } from "react";
import { useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ProfileCard from "@/components/ProfileCard";
import { Sparkles, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function ProfileView() {
  const [match, params] = useRoute("/:username");
  const username = params?.username;

  const { data: profileData, isLoading, error } = useQuery({
    queryKey: [`/api/users/${username}`],
    enabled: !!username,
  });

  useEffect(() => {
    // Set page title
    if (profileData?.user) {
      document.title = `@${profileData.user.username} - FanLinks`;
    }
  }, [profileData]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error || !profileData?.user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <div className="mb-4">
              <div className="w-16 h-16 bg-muted rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl">🔍</span>
              </div>
              <h1 className="text-2xl font-bold mb-2">Profile Not Found</h1>
              <p className="text-muted-foreground">
                The profile you're looking for doesn't exist or has been removed.
              </p>
            </div>
            <Button asChild data-testid="button-back-home">
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { user, links } = profileData;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="w-full py-4 px-4 border-b border-border">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <Button variant="ghost" size="sm" asChild data-testid="button-back">
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Link>
          </Button>
          
          <div className="flex items-center space-x-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="font-semibold text-primary">FanLinks</span>
          </div>
          
          <div className="w-16" /> {/* Spacer for centering */}
        </div>
      </div>

      {/* Profile Content */}
      <div className="max-w-md mx-auto px-4 py-8">
        <ProfileCard
          user={user}
          links={links || []}
          size="large"
          showLinks={true}
        />

        {/* FanLinks Branding */}
        {!user.isPremium && (
          <div className="mt-8 text-center">
            <p className="text-sm text-muted-foreground mb-2">
              Create your own link page
            </p>
            <Button 
              size="sm" 
              className="bg-gradient-to-r from-purple-500 to-pink-500"
              asChild
              data-testid="button-create-fanlinks"
            >
              <a href="/">
                <Sparkles className="h-4 w-4 mr-2" />
                Get FanLinks
              </a>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
