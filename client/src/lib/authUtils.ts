export function isUnauthorizedError(error: Error): boolean {
  return /^401: .*Unauthorized/.test(error.message);
}

export function handleAuthError(error: Error, toast: any) {
  if (isUnauthorizedError(error)) {
    toast({
      title: "Session Expired",
      description: "Your session has expired. Please log in again.",
      variant: "destructive",
    });
    setTimeout(() => {
      window.location.href = "/api/login";
    }, 1000);
    return true;
  }
  return false;
}

export function redirectToAuth(mode: "login" | "register" = "login") {
  // For Replit Auth, both login and register go through the same endpoint
  // The auth provider will handle showing the appropriate UI
  window.location.href = "/api/login";
}