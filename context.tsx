
import React, { useState } from 'react';
import { User, Post, MarketItem, Announcement, Notification, TabType, Order, Certificate, Ticket, Comment, Conversation, Message, Review, Minigame, DailyTask, EcoLocation } from './types';
import { BANNED_KEYWORDS } from './data';

export interface AppContextType {
  user: User;
  posts: Post[];
  comments: Comment[]; 
  marketItems: MarketItem[];
  announcements: Announcement[];
  notifications: Notification[];
  orders: Order[];
  tickets: Ticket[];
  ecoLocations: EcoLocation[]; // NEW
  activeTab: TabType;
  allUsers: Partial<User>[]; 
  conversations: Conversation[];
  reviews: Review[];
  activeMinigame: Minigame | null; 
  dailyTasks: DailyTask[]; // NEW: Current tasks for the day
  
  setActiveTab: (tab: TabType) => void;
  addPoints: (userId: string, amount: number, reason: string, type?: 'EARN' | 'SPEND') => void;
  addPost: (post: Post) => void;
  updatePost: (post: Post) => void; 
  deletePost: (postId: string) => void;
  hidePost: (postId: string) => void;
  reportPost: (postId: string, reason: string) => void;
  dismissReports: (postId: string) => void;
  addComment: (postId: string, content: string) => void;
  updateComment: (commentId: string, content: string) => void; 
  deleteComment: (commentId: string, postId?: string) => void; // Updated signature
  reportComment: (commentId: string, reason: string) => void; // NEW
  dismissCommentReports: (commentId: string) => void; // NEW
  addMarketItem: (item: MarketItem) => void;
  addAnnouncement: (item: Announcement) => void;
  addEcoLocation: (item: EcoLocation) => boolean; // Updated signature
  verifyEcoLocation: (locationId: string) => void; 
  addEcoLocationReview: (locationId: string, rating: number, comment: string) => void;
  approveEcoLocation: (locationId: string) => void; // NEW ADMIN
  rejectEcoLocation: (locationId: string) => void; // NEW ADMIN
  toggleLike: (postId: string) => void;
  buyItem: (item: MarketItem) => boolean;
  confirmOrder: (orderId: string) => void;
  cancelOrder: (orderId: string) => void;
  disputeOrder: (orderId: string) => void;
  rateUser: (orderId: string, targetUserId: string, rating: number, comment: string) => void;
  updateUser: (u: Partial<User>) => void;
  sendFriendRequest: (targetId: string) => void;
  acceptFriendRequest: (targetId: string) => void;
  removeFriend: (targetId: string) => void;
  registerEvent: (postId: string) => void;
  checkInEvent: (ticketId: string, method: 'QR_SCAN' | 'CODE_INPUT' | 'GPS') => boolean;
  votePoll: (postId: string, optionId: number) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAllNotifications: () => void;
  logout: () => void;
  isMobile: boolean;
  unreadCount: number;
  waterPlant: () => void;
  issueCertificate: (type: Certificate['type']) => void;
  updateMinigame: (game: Minigame) => void; 
  
  // Chat Functions
  sendMessage: (receiverId: string, content: string) => void;
  getConversation: (partnerId: string) => Conversation | undefined;
  markConversationRead: (conversationId: string) => void;

  // Viral/Seen Tracking
  markPostAsSeen: (postId: string) => void;
  clearSeenPosts: () => void;
}

export const AppContext = React.createContext<AppContextType | null>(null);

export const useAppContext = () => {
  const context = React.useContext(AppContext);
  if (!context) throw new Error("AppContext used outside provider");
  return context;
};
