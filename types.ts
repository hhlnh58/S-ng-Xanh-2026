
export type UserRole = 'USER' | 'ORGANIZER' | 'ADMIN';
export type TabType = 'HOME' | 'MAP' | 'SOCIAL' | 'MARKET' | 'PROFILE' | 'ADMIN';
export type PollutionStatus = 'NEW' | 'PROCESSING' | 'RESOLVED' | 'REJECTED';
export type PostType = 'ACTION' | 'EVENT' | 'POLLUTION_REPORT' | 'DISCUSSION' | 'POLL';
export type PrivacyLevel = 'PUBLIC' | 'FRIENDS' | 'PRIVATE';
export type NotificationType = 'INTERACTION' | 'FRIEND_REQ' | 'REMINDER' | 'SYSTEM' | 'VIOLATION' | 'ACHIEVEMENT';

export type OrderStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED';

export type EventType = 'OFFLINE' | 'ONLINE' | 'HYBRID';
export type TicketStatus = 'REGISTERED' | 'CHECKED_IN' | 'CANCELLED' | 'NO_SHOW';

// NEW: Task Action Types for Tracking
export type TaskActionType = 'WATER' | 'LIKE' | 'COMMENT' | 'POST' | 'REPORT' | 'BUY' | 'SHARE';

// NEW: Eco Spot Types
export type EcoLocationType = 'BATTERY' | 'CLOTHES' | 'REFILL' | 'SCRAP' | 'TOILET' | 'TRASH_BIN';

export interface EcoLocationReview {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  comment: string;
  timestamp: number;
}

export interface EcoLocation {
  id: string;
  name: string;
  type: EcoLocationType;
  address: string;
  coordinates: [number, number];
  status: 'VERIFIED' | 'USER_REPORTED';
  reporterId?: string; // If user reported
  description?: string;
  image?: string;
  
  // New verification logic
  verifiedBy: string[]; // List of userIDs who verified this spot
  reviews: EcoLocationReview[];
  averageRating: number;
}

export interface Certificate {
  id: string;
  type: 'STREAK_5' | 'TOP_CONTRIBUTOR' | 'GREEN_HERO';
  code: string;
  issueDate: string;
  startDate: string;
  endDate: string;
  userName: string;
  userUnit: string;
}

export interface Ticket {
  id: string;
  eventId: string;
  eventTitle: string;
  userId: string;
  userName: string;
  userUnit: string;
  qrCode: string; 
  status: TicketStatus;
  registeredAt: number;
  checkInAt?: number;
  checkInMethod?: 'QR_SCAN' | 'CODE_INPUT' | 'GPS';
}

export interface Order {
  id: string;
  itemId: string;
  itemName: string;
  itemImage: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  amount: number;
  status: OrderStatus;
  timestamp: number;
  isRated?: boolean;
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  content: string;
  timestamp: number;
  isRead: boolean;
  relatedId?: string;
  meta?: {
    image?: string;
    avatar?: string;
    actionLabel?: string;
  };
}

export interface PointTransaction {
  id: string;
  amount: number;
  reason: string;
  timestamp: number;
  type: 'EARN' | 'SPEND';
  balanceAfter: number;
}

export interface LevelInfo {
  level: number;
  name: string;
  minPoints: number;
  privilege: string;
  description: string;
}

export interface PrivacySettings {
  profile: PrivacyLevel;
  posts: PrivacyLevel;
  allowSearch: boolean;
}

export interface DailyTask {
  id: string;
  actionType: TaskActionType; // Used for auto-tracking
  label: string;
  gp: number;
  target: number; // e.g., Like 3 posts
  icon: string;
  color: string;
  linkTab?: TabType; // Where to go to do this task
}

export interface Review {
  id: string;
  orderId: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar: string;
  targetUserId: string;
  rating: number;
  comment: string;
  timestamp: number;
}

export interface Message {
  id: string;
  senderId: string;
  content: string;
  timestamp: number;
  isFlagged: boolean;
}

export interface Conversation {
  id: string;
  participants: string[];
  messages: Message[];
  lastMessageTime: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  unit: string;
  points: number;
  escrowPoints: number;
  level: number;
  role: UserRole;
  streak: number;
  streakShields: number;
  lastLoginDate: string;
  
  // Updated Task Tracking
  completedDailyTasks: string[]; // List of Task IDs completed today
  dailyTaskProgress: Record<string, number>; // Map: { 'DAILY_LIKE': 2 } (Current progress)
  
  // NEW: Eco Submission Tracking
  dailyEcoSubmissions: {
    date: string; // YYYY-MM-DD
    count: number;
  };

  certificates: Certificate[];
  badges: string[];
  joinedAt: string;
  history: PointTransaction[];
  tickets: string[];
  friends: string[];
  friendRequests: string[];
  sentRequests: string[];
  privacy: PrivacySettings;
  hiddenPostIds: string[]; 
  seenPostIds: string[]; 
  rating: number;
  reviewCount: number;
}

export interface ReportEntry {
  userId: string;
  userName: string;
  reason: string;
  timestamp: number;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  timestamp: number;
  reports?: ReportEntry[]; // New field for reporting comments
}

export interface EventConfig {
  eventType: EventType;
  eventDate: string;
  startTime: string;
  endTime: string;
  quota: number;
  registeredUserIds: string[];
  organizationUnit: string;
  onlineLink?: string;
  onlinePlatform?: string; 
  checkInCode?: string; 
  locationName?: string;
  address?: string;
  coordinates?: [number, number];
  pointsRegister: number;
  pointsCheckIn: number;
  requiresTicket: boolean;
}

export interface PollOption {
  id: number;
  text: string;
  votes: number;
}

export interface PollConfig {
  question: string;
  options: PollOption[];
  totalVotes: number;
  votedUserIds: string[];
  userChoiceId?: number;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  title?: string;
  image?: string;
  type: PostType;
  likes: number;
  isLiked?: boolean;
  comments: number;
  timestamp: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  locationName?: string;
  address?: string;
  coordinates?: [number, number];
  pollutionStatus?: PollutionStatus;
  eventConfig?: EventConfig;
  pollConfig?: PollConfig;
  reports?: ReportEntry[]; 
}

export interface MarketItem {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerAvatar?: string;
  sellerPhone?: string;
  sellerUnit?: string;
  name: string;
  price: number;
  image: string;
  description: string;
  category: 'VOUCHER' | 'ITEM' | 'DOC';
  isUserListing?: boolean;
  status?: 'AVAILABLE' | 'SOLD' | 'IN_ESCROW';
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  type: 'URGENT' | 'NEWS' | 'SYSTEM';
  linkText?: string;
  image?: string; 
}

export interface QuizQuestion {
  q: string;
  options: string[];
  a: number; // Index of correct answer
}

export interface Minigame {
  id: string;
  title: string;
  description: string;
  questions: QuizQuestion[];
  rewardPerQuestion: number;
  isActive: boolean;
}
