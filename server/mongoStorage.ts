import { connectToMongoDB } from './mongodb';
import { User, Link, LinkClick, ProfileView, IUser, ILink, ILinkClick, IProfileView } from './mongoModels';

// Storage interface implementation for MongoDB
export class MongoStorage {
  private initialized = false;

  private async ensureConnection() {
    if (!this.initialized) {
      await connectToMongoDB();
      this.initialized = true;
    }
  }

  // User operations
  async getUser(userId: string): Promise<IUser | null> {
    await this.ensureConnection();
    const user = await User.findOne({ _id: userId });
    if (!user) return null;
    return { ...user.toObject(), id: user._id } as IUser;
  }

  async getUserByUsername(username: string): Promise<IUser | null> {
    await this.ensureConnection();
    const user = await User.findOne({ username });
    if (!user) return null;
    return { ...user.toObject(), id: user._id } as IUser;
  }

  async getUserByEmail(email: string): Promise<IUser | null> {
    await this.ensureConnection();
    const user = await User.findOne({ email });
    if (!user) return null;
    return { ...user.toObject(), id: user._id } as IUser;
  }

  async createUser(userData: IUser): Promise<IUser> {
    await this.ensureConnection();
    const user = new User(userData);
    return await user.save();
  }

  async upsertUser(userData: IUser): Promise<IUser> {
    await this.ensureConnection();
    const userId = userData._id || userData.id;
    if (userId) {
      const updated = await User.findByIdAndUpdate(
        userId,
        { ...userData, updatedAt: new Date() },
        { new: true, upsert: true }
      );
      return { ...updated!.toObject(), id: updated!._id } as IUser;
    } else {
      const user = new User(userData);
      const saved = await user.save();
      return { ...saved.toObject(), id: saved._id } as IUser;
    }
  }

  async updateUser(userId: string, updates: Partial<IUser>): Promise<IUser | null> {
    await this.ensureConnection();
    return await User.findByIdAndUpdate(
      userId, 
      { ...updates, updatedAt: new Date() }, 
      { new: true }
    );
  }

  async updateUserPremiumStatus(userId: string, isPremium: boolean): Promise<IUser | null> {
    await this.ensureConnection();
    return await User.findByIdAndUpdate(
      userId,
      { isPremium, updatedAt: new Date() },
      { new: true }
    );
  }

  async updateUserProfile(userId: string, updates: Partial<IUser>): Promise<IUser | null> {
    await this.ensureConnection();
    
    // Handle username update carefully to avoid duplicates
    if (updates.username) {
      const existingUser = await User.findOne({ username: updates.username, _id: { $ne: userId } });
      if (existingUser) {
        throw new Error(`Username "${updates.username}" is already taken`);
      }
    }
    
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { ...updates, updatedAt: new Date() },
      { new: true }
    );
    
    if (!updatedUser) return null;
    return { ...updatedUser.toObject(), id: updatedUser._id } as IUser;
  }

  async updateUserStripeInfo(userId: string, customerId: string, subscriptionId?: string): Promise<void> {
    await this.ensureConnection();
    await User.findByIdAndUpdate(userId, {
      stripeCustomerId: customerId,
      ...(subscriptionId && { stripeSubscriptionId: subscriptionId }),
      updatedAt: new Date()
    });
  }

  // Link operations
  async getUserLinks(userId: string): Promise<ILink[]> {
    await this.ensureConnection();
    return await Link.find({ userId, isActive: true }).sort({ order: 1, createdAt: 1 });
  }

  async getLinkById(linkId: string): Promise<ILink | null> {
    await this.ensureConnection();
    return await Link.findById(linkId);
  }

  async createLink(linkData: ILink): Promise<ILink> {
    await this.ensureConnection();
    const link = new Link(linkData);
    return await link.save();
  }

  async updateLink(linkId: string, updates: Partial<ILink>): Promise<ILink | null> {
    await this.ensureConnection();
    return await Link.findByIdAndUpdate(
      linkId,
      { ...updates, updatedAt: new Date() },
      { new: true }
    );
  }

  async deleteLink(linkId: string): Promise<void> {
    await this.ensureConnection();
    await Link.findByIdAndDelete(linkId);
  }

  // Analytics operations
  async recordLinkClick(clickData: ILinkClick): Promise<void> {
    await this.ensureConnection();
    const linkClick = new LinkClick(clickData);
    await linkClick.save();
  }

  async recordProfileView(viewData: IProfileView): Promise<void> {
    await this.ensureConnection();
    const profileView = new ProfileView(viewData);
    await profileView.save();
  }

  async getUserAnalytics(userId: string): Promise<any> {
    await this.ensureConnection();
    
    const links = await Link.find({ userId });
    const linkIds = links.map(link => link._id);
    
    // Get total link clicks
    const totalClicks = await LinkClick.countDocuments({ userId });
    
    // Get clicks by link
    const clicksByLink = await LinkClick.aggregate([
      { $match: { linkId: { $in: linkIds } } },
      { $group: { _id: '$linkId', clicks: { $sum: 1 } } }
    ]);
    
    // Get total profile views
    const totalViews = await ProfileView.countDocuments({ userId });
    
    // Get recent clicks (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentClicks = await LinkClick.countDocuments({ 
      userId,
      clickedAt: { $gte: thirtyDaysAgo }
    });
    
    const recentViews = await ProfileView.countDocuments({ 
      userId,
      viewedAt: { $gte: thirtyDaysAgo }
    });

    return {
      totalClicks,
      totalViews,
      recentClicks,
      recentViews,
      clicksByLink: clicksByLink.reduce((acc, item) => {
        acc[item._id] = item.clicks;
        return acc;
      }, {})
    };
  }

  // Discovery operations
  async getFeaturedProfiles(limit: number = 10): Promise<IUser[]> {
    await this.ensureConnection();
    return await User.find({ isPremium: true })
      .select('_id username bio profileImageUrl profileTheme profileGradient profileBackgroundImage profilePhotoEffect')
      .limit(limit)
      .sort({ createdAt: -1 });
  }

  async getPublicProfiles(limit: number = 12): Promise<IUser[]> {
    await this.ensureConnection();
    return await User.find({ username: { $ne: null } })
      .select('_id username bio profileImageUrl isPremium profileTheme')
      .limit(limit)
      .sort({ createdAt: -1 });
  }

  // Admin operations
  async getAllUsers(): Promise<IUser[]> {
    await this.ensureConnection();
    return await User.find().sort({ createdAt: -1 });
  }

  async getAdminStats(): Promise<any> {
    await this.ensureConnection();
    
    const totalUsers = await User.countDocuments();
    const premiumUsers = await User.countDocuments({ isPremium: true });
    const totalLinks = await Link.countDocuments();
    const totalClicks = await LinkClick.countDocuments();
    const totalViews = await ProfileView.countDocuments();
    
    // Get stats for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const newUsers = await User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });
    const newLinks = await Link.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });
    const recentClicks = await LinkClick.countDocuments({ clickedAt: { $gte: thirtyDaysAgo } });
    const recentViews = await ProfileView.countDocuments({ viewedAt: { $gte: thirtyDaysAgo } });

    return {
      totalUsers,
      premiumUsers,
      totalLinks,
      totalClicks,
      totalViews,
      newUsers,
      newLinks,
      recentClicks,
      recentViews
    };
  }
}

export const mongoStorage = new MongoStorage();