export type Role = 'USER' | 'ADMIN';
export type ItemType = 'LOST' | 'FOUND';
export type ItemStatus = 'ACTIVE' | 'MATCHED' | 'CLAIMED' | 'RECOVERED' | 'CLOSED';
export type ItemCategory =
  | 'ELECTRONICS'
  | 'DOCUMENTS'
  | 'WALLETS_BAGS'
  | 'KEYS'
  | 'JEWELRY_WATCHES'
  | 'CLOTHING'
  | 'ACCESSORIES'
  | 'PETS'
  | 'OTHER';

export type ClaimStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'HANDOVER_CONFIRMED';

export type NotificationType =
  | 'POTENTIAL_MATCH'
  | 'NEW_MESSAGE'
  | 'CLAIM_SUBMITTED'
  | 'CLAIM_APPROVED'
  | 'CLAIM_REJECTED'
  | 'RECOVERY_CONFIRMED'
  | 'SYSTEM';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  city?: string;
  role: Role;
  suspended: boolean;
  suspensionReason?: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Item {
  id: string;
  reporterId: string;
  reporterName: string;
  type: ItemType;
  status: ItemStatus;
  title: string;
  category: ItemCategory;
  description: string;
  privateIdentifyingDetails?: string;
  verificationQuestion?: string;
  location: string;
  city: string;
  incidentDate: string;
  approximateTime?: string;
  imageUrls: string[];
  flagged: boolean;
  flagReason?: string;
  ownerHandoverConfirmed: boolean;
  ownerHandoverAt?: string;
  finderHandoverConfirmed: boolean;
  finderHandoverAt?: string;
  recoveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MatchRecord {
  id: string;
  scorePercentage: number;
  reasons: string[];
  dismissed: boolean;
  createdAt: string;
  lostItem: Item;
  foundItem: Item;
}

export interface Claim {
  id: string;
  itemId: string;
  itemTitle: string;
  itemOwnerId: string;
  claimantId: string;
  claimantName: string;
  matchId?: string;
  status: ClaimStatus;
  ownershipProofDescription: string;
  verificationAnswer?: string;
  privateEvidenceUrls: string[];
  reviewNotes?: string;
  reviewedAt?: string;
  claimantHandoverConfirmed: boolean;
  claimantHandoverAt?: string;
  ownerHandoverConfirmed: boolean;
  ownerHandoverAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  participantNames: Record<string, string>;
  itemId?: string;
  itemTitle?: string;
  lastMessagePreview?: string;
  lastMessageAt?: string;
  unreadCount: number;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  content: string;
  attachmentUrl?: string;
  readByUserIds: string[];
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  referenceId?: string;
  referenceType?: string;
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface PublicStats {
  totalReports: number;
  activeLostReports: number;
  activeFoundReports: number;
  recoveredItems: number;
  totalUsers: number;
  recoveryRatePercent: number;
}

export interface UserDashboard {
  lostReportsCount: number;
  foundReportsCount: number;
  potentialMatchesCount: number;
  pendingClaimsCount: number;
  recoveredItemsCount: number;
  unreadNotificationsCount: number;
  recentActivity: AuditLog[];
  recentNotifications: NotificationItem[];
}

export interface AdminOverview {
  totalUsers: number;
  suspendedUsers: number;
  totalLostReports: number;
  totalFoundReports: number;
  pendingClaims: number;
  recoveredItems: number;
  flaggedReports: number;
}
