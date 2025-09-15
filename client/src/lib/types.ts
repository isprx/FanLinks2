// API Response Types
import { User, Link } from "@shared/schema";

// Profile API responses
export interface ProfileResponse {
  user: {
    id: string;
    username: string | null;
    bio: string | null;
    profileImageUrl: string | null;
    isPremium: boolean | null;
    profileTheme: string | null;
    profileGradient: string | null;
    profileBackgroundImage: string | null;
    profilePhotoEffect: string | null;
  };
  links: Link[];
}

// Analytics API response
export interface AnalyticsResponse {
  totalViews: number;
  totalClicks: number;
  totalLinks: number;
  clicksByPlatform?: { platform: string; clicks: number }[];
  viewsByDate?: { date: string; views: number }[];
}

// Admin API responses
export interface AdminStatsResponse {
  totalUsers: number;
  premiumUsers: number;
  totalLinks: number;
  totalViews: number;
  totalClicks: number;
  revenueThisMonth: number;
}

// Featured/Public profiles response
export type ProfilesResponse = User[];

// Link response types
export type LinksResponse = Link[];
export type LinkResponse = Link;

// Generic API error response
export interface ApiError {
  message: string;
  details?: unknown;
}

// Stripe API responses
export interface PaymentIntentResponse {
  clientSecret: string;
}

export interface SubscriptionResponse {
  subscriptionId: string;
  clientSecret?: string;
}