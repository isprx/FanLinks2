import {
  users,
  links,
  linkClicks,
  profileViews,
  type User,
  type UpsertUser,
  type Link,
  type InsertLink,
  type LinkClick,
  type InsertLinkClick,
  type ProfileView,
  type InsertProfileView,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, count } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByUsername(username: string): Promise<User | undefined>;
  updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId: string): Promise<User>;
  updateUserPremiumStatus(userId: string, isPremium: boolean): Promise<User>;
  updateUserProfile(userId: string, data: Partial<User>): Promise<User>;
  getAllUsers(): Promise<User[]>;
  
  // Link operations
  getUserLinks(userId: string): Promise<Link[]>;
  createLink(link: InsertLink): Promise<Link>;
  updateLink(linkId: string, data: Partial<Link>): Promise<Link>;
  deleteLink(linkId: string): Promise<void>;
  getLinkById(linkId: string): Promise<Link | undefined>;
  
  // Analytics operations
  recordLinkClick(click: InsertLinkClick): Promise<LinkClick>;
  recordProfileView(view: InsertProfileView): Promise<ProfileView>;
  getUserAnalytics(userId: string): Promise<any>;
  getAdminStats(): Promise<any>;
  
  // Discovery operations
  getFeaturedProfiles(): Promise<User[]>;
  getPublicProfiles(limit?: number): Promise<User[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        stripeCustomerId,
        stripeSubscriptionId,
        isPremium: true,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserPremiumStatus(userId: string, isPremium: boolean): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        isPremium,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserProfile(userId: string, data: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  // Link operations
  async getUserLinks(userId: string): Promise<Link[]> {
    return await db
      .select()
      .from(links)
      .where(and(eq(links.userId, userId), eq(links.isActive, true)))
      .orderBy(links.order, links.createdAt);
  }

  async createLink(link: InsertLink): Promise<Link> {
    const [newLink] = await db.insert(links).values(link).returning();
    return newLink;
  }

  async updateLink(linkId: string, data: Partial<Link>): Promise<Link> {
    const [updatedLink] = await db
      .update(links)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(links.id, linkId))
      .returning();
    return updatedLink;
  }

  async deleteLink(linkId: string): Promise<void> {
    await db.delete(links).where(eq(links.id, linkId));
  }

  async getLinkById(linkId: string): Promise<Link | undefined> {
    const [link] = await db.select().from(links).where(eq(links.id, linkId));
    return link;
  }

  // Analytics operations
  async recordLinkClick(click: InsertLinkClick): Promise<LinkClick> {
    const [newClick] = await db.insert(linkClicks).values(click).returning();
    return newClick;
  }

  async recordProfileView(view: InsertProfileView): Promise<ProfileView> {
    const [newView] = await db.insert(profileViews).values(view).returning();
    return newView;
  }

  async getUserAnalytics(userId: string): Promise<any> {
    const totalViews = await db
      .select({ count: count() })
      .from(profileViews)
      .where(eq(profileViews.userId, userId));

    const totalClicks = await db
      .select({ count: count() })
      .from(linkClicks)
      .where(eq(linkClicks.userId, userId));

    const userLinks = await this.getUserLinks(userId);

    return {
      totalViews: totalViews[0]?.count || 0,
      totalClicks: totalClicks[0]?.count || 0,
      totalLinks: userLinks.length,
    };
  }

  async getAdminStats(): Promise<any> {
    const totalUsers = await db.select({ count: count() }).from(users);
    const premiumUsers = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.isPremium, true));
    const totalLinks = await db.select({ count: count() }).from(links);
    const totalViews = await db.select({ count: count() }).from(profileViews);

    return {
      totalUsers: totalUsers[0]?.count || 0,
      premiumUsers: premiumUsers[0]?.count || 0,
      totalLinks: totalLinks[0]?.count || 0,
      totalViews: totalViews[0]?.count || 0,
    };
  }

  // Discovery operations
  async getFeaturedProfiles(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(and(eq(users.isPremium, true), sql`${users.username} IS NOT NULL`))
      .orderBy(desc(users.createdAt))
      .limit(6);
  }

  async getPublicProfiles(limit = 12): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(sql`${users.username} IS NOT NULL`)
      .orderBy(desc(users.createdAt))
      .limit(limit);
  }
}

export const storage = new DatabaseStorage();
