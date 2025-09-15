import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ProfileCard from "@/components/ProfileCard";
import AuthModal from "@/components/AuthModal";
import { User, Link } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { Link as WouterLink } from "wouter";
import { Sparkles, Users, Palette, BarChart3, Smartphone, Shield } from "lucide-react";
import { ProfilesResponse } from "@/lib/types";

export default function Landing() {
  const { data: featuredProfiles, isLoading: featuredLoading } = useQuery<ProfilesResponse>({
    queryKey: ["/api/featured-profiles"],
  });

  const { data: publicProfiles, isLoading: publicLoading } = useQuery<ProfilesResponse>({
    queryKey: ["/api/public-profiles"],
  });

  const [visibleProfiles, setVisibleProfiles] = useState(12);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");

  const loadMoreProfiles = () => {
    setVisibleProfiles(prev => prev + 12);
  };

  const openAuthModal = (mode: "login" | "register") => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                FanLinks
              </span>
            </div>
            
            <div className="hidden md:flex items-center space-x-6">
              <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">
                Features
              </a>
              <a href="#premium" className="text-muted-foreground hover:text-foreground transition-colors">
                Premium
              </a>
              <a href="#profiles" className="text-muted-foreground hover:text-foreground transition-colors">
                Discover
              </a>
            </div>

            <div className="flex items-center space-x-3">
              <Button 
                variant="ghost" 
                onClick={() => openAuthModal("login")}
                data-testid="button-login"
              >
                Login
              </Button>
              <Button 
                className="bg-primary hover:bg-primary/90"
                onClick={() => openAuthModal("register")}
                data-testid="button-get-started"
              >
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-gradient pt-16 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="pt-16 pb-8">
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="block">Your social hub,</span>
              <span className="bg-gradient-to-r from-primary via-pink-500 to-yellow-500 bg-clip-text text-transparent">
                one link away
              </span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Create a stunning profile page that showcases all your social links, payment options, and contact information in one beautiful place.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                size="lg"
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:scale-105 transition-transform"
                onClick={() => openAuthModal("register")}
                data-testid="button-create-fanlinks"
              >
                Create Your FanLinks
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="border-border hover:bg-accent"
                data-testid="button-view-demo"
              >
                View Demo Profile
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Premium Profiles */}
      <section id="profiles" className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Featured Premium Profiles</h2>
            <p className="text-muted-foreground text-lg">Discover amazing creators and their premium profiles</p>
          </div>

          {featuredLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-card rounded-xl p-6 border border-border">
                    <div className="w-24 h-24 bg-muted rounded-full mx-auto mb-4"></div>
                    <div className="h-4 bg-muted rounded mb-2"></div>
                    <div className="h-3 bg-muted rounded mb-4"></div>
                    <div className="space-y-2">
                      <div className="h-8 bg-muted rounded"></div>
                      <div className="h-8 bg-muted rounded"></div>
                      <div className="h-8 bg-muted rounded"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
              {featuredProfiles && featuredProfiles.map((user: User) => (
                <div key={user.id} className="premium-glow">
                  <WouterLink href={`/${user.username}`}>
                    <ProfileCard
                      user={user}
                      links={[]} // We'll load links separately for each profile if needed
                      size="large"
                      showLinks={false}
                    />
                  </WouterLink>
                </div>
              ))}
            </div>
          )}

          {/* Regular Profiles Section */}
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold mb-4">Discover More Creators</h3>
            <p className="text-muted-foreground">Join thousands of creators sharing their links</p>
          </div>

          {publicLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-card rounded-lg p-4 border border-border">
                    <div className="w-16 h-16 bg-muted rounded-full mx-auto mb-3"></div>
                    <div className="h-3 bg-muted rounded mb-1"></div>
                    <div className="h-2 bg-muted rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {publicProfiles && publicProfiles.slice(0, visibleProfiles).map((user: User) => (
                <WouterLink key={user.id} href={`/${user.username}`}>
                  <ProfileCard
                    user={user}
                    links={[]}
                    size="small"
                    showLinks={false}
                  />
                </WouterLink>
              ))}
            </div>
          )}

          {publicProfiles && visibleProfiles < publicProfiles.length && (
            <div className="text-center mt-8">
              <Button
                variant="secondary"
                onClick={loadMoreProfiles}
                data-testid="button-load-more"
              >
                Load More Profiles
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 px-4 sm:px-6 lg:px-8 bg-secondary/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need in one place</h2>
            <p className="text-muted-foreground text-lg">Powerful features to showcase your digital presence</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card>
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mb-4">
                  <Sparkles className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Unlimited Links</h3>
                <p className="text-muted-foreground">Add as many social, payment, and contact links as you want. No limits, no restrictions.</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center mb-4">
                  <Palette className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Custom Themes</h3>
                <p className="text-muted-foreground">Personalize your profile with custom colors, gradients, and backgrounds. Stand out from the crowd.</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Analytics</h3>
                <p className="text-muted-foreground">Track clicks, views, and engagement. Understand your audience better with detailed analytics.</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-red-600 rounded-lg flex items-center justify-center mb-4">
                  <Smartphone className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Mobile Optimized</h3>
                <p className="text-muted-foreground">Your profile looks perfect on any device. Responsive design ensures great experience everywhere.</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Secure & Fast</h3>
                <p className="text-muted-foreground">Built with security in mind. Fast loading times and reliable uptime guarantee.</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Community</h3>
                <p className="text-muted-foreground">Join a growing community of creators, artists, and entrepreneurs building their digital presence.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Premium Section */}
      <section id="premium" className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Unlock Premium Features</h2>
            <p className="text-muted-foreground text-lg">Take your profile to the next level with premium customization options</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Free Plan */}
            <Card>
              <CardContent className="p-8">
                <h3 className="text-2xl font-bold mb-4">Free</h3>
                <div className="text-3xl font-bold mb-6">$0<span className="text-base text-muted-foreground">/month</span></div>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center">
                    <span className="text-green-500 mr-3">✓</span>
                    <span>Unlimited links</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-3">✓</span>
                    <span>Basic customization</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-3">✓</span>
                    <span>Profile analytics</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-3">✓</span>
                    <span>Mobile optimized</span>
                  </li>
                </ul>
                <Button 
                  className="w-full" 
                  variant="secondary"
                  onClick={() => openAuthModal("register")}
                  data-testid="button-get-started-free"
                >
                  Get Started Free
                </Button>
              </CardContent>
            </Card>

            {/* Premium Plan */}
            <Card className="premium-card premium-glow">
              <CardContent className="p-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-2xl font-bold">Premium</h3>
                  <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-semibold">
                    ⭐ Most Popular
                  </Badge>
                </div>
                <div className="text-3xl font-bold mb-6">$9.99<span className="text-base text-muted-foreground">/month</span></div>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center">
                    <span className="text-green-500 mr-3">✓</span>
                    <span>Everything in Free</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-3">✓</span>
                    <span>Custom colors & gradients</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-3">✓</span>
                    <span>Background images</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-3">✓</span>
                    <span>Profile photo effects</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-3">✓</span>
                    <span>Priority support</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-3">✓</span>
                    <span>Remove FanLinks branding</span>
                  </li>
                </ul>
                <Button 
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:scale-105 transition-transform"
                  onClick={() => openAuthModal("register")}
                  data-testid="button-upgrade-premium"
                >
                  Upgrade to Premium
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary/20 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
                <span className="text-xl font-bold">FanLinks</span>
              </div>
              <p className="text-muted-foreground">The easiest way to share all your social links in one place.</p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#features" className="hover:text-foreground transition-colors">Features</a></li>
                <li><a href="#premium" className="hover:text-foreground transition-colors">Premium</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Analytics</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Templates</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Terms</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Connect</h3>
              <div className="flex space-x-4">
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  <span className="sr-only">Twitter</span>
                  📱
                </a>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  <span className="sr-only">Instagram</span>
                  📷
                </a>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  <span className="sr-only">Discord</span>
                  💬
                </a>
              </div>
            </div>
          </div>
          
          <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2024 FanLinks. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Authentication Modal */}
      <AuthModal 
        open={authModalOpen} 
        onOpenChange={setAuthModalOpen}
        mode={authMode}
      />
    </div>
  );
}
