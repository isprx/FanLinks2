import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, Plus, Settings, Eye, MousePointerClick } from "lucide-react";

export default function Home() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const { data: analytics } = useQuery({
    queryKey: ["/api/analytics"],
    enabled: isAuthenticated,
  });

  const { data: links } = useQuery({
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
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-bold">F</span>
              </div>
              <span className="text-xl font-bold">FanLinks</span>
            </div>
            
            <div className="flex items-center space-x-4">
              {user.username && (
                <Button variant="outline" asChild data-testid="button-view-profile">
                  <Link href={`/${user.username}`}>
                    <Eye className="h-4 w-4 mr-2" />
                    View Profile
                  </Link>
                </Button>
              )}
              <Button variant="outline" asChild data-testid="button-logout">
                <a href="/api/logout">Logout</a>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" data-testid="text-welcome">
            Welcome back, {user.firstName || user.username || "there"}! 👋
          </h1>
          <p className="text-muted-foreground">
            Manage your links and track your profile performance
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <Plus className="h-8 w-8 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">Add Links</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Share your social media and contact info
              </p>
              <Button asChild className="w-full" data-testid="button-manage-links">
                <Link href="/editor">Manage Links</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Settings className="h-8 w-8 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">Customize Profile</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Personalize your profile appearance
              </p>
              <Button asChild className="w-full" data-testid="button-edit-profile">
                <Link href="/editor">Edit Profile</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <BarChart3 className="h-8 w-8 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">View Analytics</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Track clicks and profile views
              </p>
              <Button variant="outline" className="w-full" data-testid="button-view-analytics">
                Coming Soon
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Analytics Overview */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Views</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-total-views">
                  {analytics.totalViews || 0}
                </div>
                <p className="text-xs text-muted-foreground">Profile visits</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Link Clicks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-total-clicks">
                  {analytics.totalClicks || 0}
                </div>
                <p className="text-xs text-muted-foreground">Total link clicks</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Active Links</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-total-links">
                  {analytics.totalLinks || 0}
                </div>
                <p className="text-xs text-muted-foreground">Links on profile</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Recent Links */}
        {links && links.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Your Links</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {links.slice(0, 5).map((link: any) => (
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
                        <p className="font-medium" data-testid={`text-link-title-${link.platform}`}>
                          {link.title}
                        </p>
                        <p className="text-sm text-muted-foreground" data-testid={`text-link-url-${link.platform}`}>
                          {link.url}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-muted-foreground">
                        {link.category}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              
              {links.length > 5 && (
                <div className="mt-4 text-center">
                  <Button variant="outline" asChild data-testid="button-view-all-links">
                    <Link href="/editor">View All Links</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {(!links || links.length === 0) && (
          <Card>
            <CardContent className="p-12 text-center">
              <Plus className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No links yet</h3>
              <p className="text-muted-foreground mb-6">
                Start building your profile by adding your first link
              </p>
              <Button asChild data-testid="button-add-first-link">
                <Link href="/editor">Add Your First Link</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
