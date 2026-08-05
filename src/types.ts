/**
 * Shared Type Definitions for Student Hub & Marketplace
 */

export type UserRole = 'student' | 'business' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  school: string;
  country: string;
  avatar: string;
  isPremium: boolean;
  role: UserRole;
  verified: boolean;
  createdAt: string;
  isBlocked?: boolean;
  isSuspended?: boolean;
}

export interface Poll {
  question: string;
  options: { text: string; votes: string[] }[]; // array of user emails who voted
}

export interface Comment {
  id: string;
  userName: string;
  userEmail: string;
  userAvatar: string;
  text: string;
  createdAt: string;
}

export interface Post {
  id: string;
  userEmail: string;
  userName: string;
  userAvatar: string;
  caption: string;
  images: string[];
  likes: string[]; // array of user emails
  comments: Comment[];
  community: string; // e.g. "UPSA", "University of Ghana", etc. or "General"
  poll?: Poll;
  isPinned?: boolean;
  createdAt: string;
}

export interface Community {
  id: string;
  name: string;
  description: string;
  image: string;
  members: string[]; // user emails
  admin: string; // admin user email
  isLocked?: boolean;
}

export interface ChatMessage {
  id: string;
  senderEmail: string;
  senderName: string; // could be Anonymous name
  receiverEmail: string;
  message: string;
  anonymous: boolean;
  anonymousName?: string; // e.g., "Anonymous Lion"
  read: boolean;
  createdAt: string;
}

export interface ContactExchange {
  id: string;
  senderEmail: string;
  receiverEmail: string;
  status: 'pending' | 'accepted' | 'declined';
  senderContact: string; // Phone or WhatsApp or Social handles
  receiverContact: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  price: number; // in GHC
  description: string;
  image: string;
  category: 'provisions' | 'gadgets' | 'accessories';
  contact: string;
}

export interface Business {
  id: string;
  ownerEmail: string;
  shopName: string;
  description: string;
  products: Product[];
  paymentStatus: 'pending' | 'paid';
  expiryDate?: string;
  verificationStatus: 'pending' | 'approved' | 'rejected' | 'suspended';
  createdAt: string;
}

export interface Payment {
  id: string;
  userEmail: string;
  amount: number; // in GHC
  reference: string;
  status: 'pending' | 'success' | 'failed';
  paymentMethod: 'MTN MoMo' | 'Telecel Cash' | 'AirtelTigo Money';
  subscriptionType: 'premium' | 'business';
  createdAt: string;
}

export interface Report {
  id: string;
  reporterEmail: string;
  reportedItemType: 'user' | 'post' | 'comment' | 'chat';
  reportedItemId: string;
  reason: 'harassment' | 'scam' | 'bullying' | 'fake account' | 'explicit content';
  details: string;
  status: 'pending' | 'resolved';
  createdAt: string;
}

export interface Notification {
  id: string;
  userEmail: string; // target user
  title: string;
  message: string;
  type: 'like' | 'comment' | 'message' | 'report' | 'business_approval' | 'payment_success' | 'contact_exchange';
  read: boolean;
  createdAt: string;
}
