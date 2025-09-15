import mongoose from 'mongoose';

// User Schema
const userSchema = new mongoose.Schema({
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  email: { type: String, unique: true, sparse: true },
  firstName: String,
  lastName: String,
  profileImageUrl: String,
  username: { type: String, unique: true, sparse: true },
  bio: String,
  isPremium: { type: Boolean, default: false },
  stripeCustomerId: String,
  stripeSubscriptionId: String,
  profileTheme: { type: String, default: 'default' },
  profileGradient: String,
  profileBackgroundImage: String,
  profilePhotoEffect: String,
  isAdmin: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true,
  _id: false // Disable auto _id since we're setting it manually
});

// Link Schema
const linkSchema = new mongoose.Schema({
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  userId: { type: String, required: true, ref: 'User' },
  title: { type: String, required: true },
  url: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['social', 'payment', 'contact'], 
    required: true 
  },
  platform: { type: String, required: true },
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true,
  _id: false
});

// Link Click Schema
const linkClickSchema = new mongoose.Schema({
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  linkId: { type: String, required: true, ref: 'Link' },
  userId: { type: String, required: true, ref: 'User' },
  clickedAt: { type: Date, default: Date.now },
  ipAddress: String,
  userAgent: String
}, {
  timestamps: false,
  _id: false
});

// Profile View Schema
const profileViewSchema = new mongoose.Schema({
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  userId: { type: String, required: true, ref: 'User' },
  viewedAt: { type: Date, default: Date.now },
  ipAddress: String,
  userAgent: String
}, {
  timestamps: false,
  _id: false
});

// Session Schema (for express-session)
const sessionSchema = new mongoose.Schema({
  _id: String,
  expires: Date,
  session: mongoose.Schema.Types.Mixed
}, {
  timestamps: false
});

// Export models
export const User = mongoose.model('User', userSchema);
export const Link = mongoose.model('Link', linkSchema);
export const LinkClick = mongoose.model('LinkClick', linkClickSchema);
export const ProfileView = mongoose.model('ProfileView', profileViewSchema);
export const Session = mongoose.model('sessions', sessionSchema);

// Types for TypeScript
export interface IUser {
  _id?: string;
  id?: string; // For compatibility with existing code
  email?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  profileImageUrl?: string | null;
  username?: string | null;
  bio?: string | null;
  isPremium?: boolean;
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  profileTheme?: string | null;
  profileGradient?: string | null;
  profileBackgroundImage?: string | null;
  profilePhotoEffect?: string | null;
  isAdmin?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ILink {
  _id?: string;
  userId: string;
  title: string;
  url: string;
  category: 'social' | 'payment' | 'contact';
  platform: string;
  isActive?: boolean | null;
  order?: number | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ILinkClick {
  _id?: string;
  linkId: string;
  userId: string;
  clickedAt?: Date;
  ipAddress?: string;
  userAgent?: string;
}

export interface IProfileView {
  _id?: string;
  userId: string;
  viewedAt?: Date;
  ipAddress?: string;
  userAgent?: string;
}