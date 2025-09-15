import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Chrome, Github, Twitter, Apple, Sparkles } from "lucide-react";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode?: "login" | "register";
}

export default function AuthModal({ open, onOpenChange, mode = "login" }: AuthModalProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleAuthClick = (method: string) => {
    setIsLoading(true);
    // All methods go through the same Replit Auth endpoint
    // Replit Auth will show the appropriate login options
    window.location.href = "/api/login";
  };

  const isRegisterMode = mode === "register";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
          </div>
          <DialogTitle className="text-2xl font-bold">
            {isRegisterMode ? "Create your account" : "Welcome back"}
          </DialogTitle>
          <DialogDescription>
            {isRegisterMode 
              ? "Join FanLinks and create your social hub" 
              : "Sign in to your FanLinks account"
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-6">
          {/* Primary CTA - Email/Password */}
          <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5">
            <CardContent className="p-4">
              <Button
                onClick={() => handleAuthClick("email")}
                disabled={isLoading}
                className="w-full h-12 bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:scale-105 transition-transform"
                data-testid="button-auth-email"
              >
                <Mail className="w-5 h-5 mr-3" />
                {isRegisterMode ? "Sign up with Email" : "Sign in with Email"}
              </Button>
              <p className="text-xs text-muted-foreground text-center mt-2">
                {isRegisterMode 
                  ? "Create a new account with your email address"
                  : "Use your email and password to sign in"
                }
              </p>
            </CardContent>
          </Card>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
            </div>
          </div>

          {/* Social Login Options */}
          <div className="space-y-3">
            <Button
              variant="outline"
              onClick={() => handleAuthClick("google")}
              disabled={isLoading}
              className="w-full h-12 border-border hover:bg-accent"
              data-testid="button-auth-google"
            >
              <Chrome className="w-5 h-5 mr-3 text-red-500" />
              Continue with Google
            </Button>

            <Button
              variant="outline"
              onClick={() => handleAuthClick("github")}
              disabled={isLoading}
              className="w-full h-12 border-border hover:bg-accent"
              data-testid="button-auth-github"
            >
              <Github className="w-5 h-5 mr-3" />
              Continue with GitHub
            </Button>

            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={() => handleAuthClick("twitter")}
                disabled={isLoading}
                className="h-12 border-border hover:bg-accent"
                data-testid="button-auth-twitter"
              >
                <Twitter className="w-5 h-5 text-blue-500" />
              </Button>
              <Button
                variant="outline"
                onClick={() => handleAuthClick("apple")}
                disabled={isLoading}
                className="h-12 border-border hover:bg-accent"
                data-testid="button-auth-apple"
              >
                <Apple className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Terms and Privacy */}
          <p className="text-xs text-muted-foreground text-center mt-6 px-4">
            By {isRegisterMode ? "creating an account" : "signing in"}, you agree to our{" "}
            <a href="#" className="underline hover:text-foreground">Terms of Service</a> and{" "}
            <a href="#" className="underline hover:text-foreground">Privacy Policy</a>.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}