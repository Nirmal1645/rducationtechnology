export type UserRole = 'student' | 'expert' | 'admin';

export type ConnectionMethod = 'video' | 'audio' | 'chat' | 'in-person';

export type AvailabilityStatus = 'online' | 'busy' | 'offline';

export type VerificationStatus = 'Pending Verification' | 'Verified' | 'Rejected';

export type PaymentModel = 'per-minute' | 'fixed' | 'subscription' | 'mentorship';

export type SubjectCategory =
  | 'Mathematics'
  | 'Physics'
  | 'Chemistry'
  | 'Biology'
  | 'Computer Science'
  | 'Programming'
  | 'Commerce'
  | 'Accounting'
  | 'Economics'
  | 'Finance'
  | 'Statistics'
  | 'Engineering'
  | 'English'
  | 'Other subjects';

export interface ReviewItem {
  id: string;
  studentName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface ExpertDocument {
  name: string;
  type: string;
  uploadedAt: string;
  sizeLabel?: string;
}

export interface GeoLocation {
  lat: number;
  lng: number;
  area: string;
  city: string;
}

export interface Expert {
  id: string;
  name: string;
  email: string;
  phone: string;
  linkedinId?: string;
  avatar: string;
  qualification: string;
  degreeLevel: 'PhD' | "Master's" | "Bachelor's" | 'Professor';
  institution: string;
  degreeDetails: string;
  primarySubject: SubjectCategory;
  specializations: SubjectCategory[];
  topics: string[];
  yearsExperience: number;
  rating: number;
  reviewCount: number;
  completedSessions: number;
  pricePerMin: number;
  fixedSessionPrice: number;
  availability: AvailabilityStatus;
  responseTimeMins: number;
  location: GeoLocation;
  methods: ConnectionMethod[];
  verificationStatus: VerificationStatus;
  verificationNote?: string;
  documents: ExpertDocument[];
  bio: string;
  languages: string[];
  totalEarnings: number;
  reviews: ReviewItem[];
  distanceKm?: number;
  matchScore?: number;
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  grade: string;
  city: string;
  location: GeoLocation;
  favorites: string[];
  subscriptionPlan: 'Pay-As-You-Go' | 'EduTech Plus (Monthly)' | 'Premium Academic Mentorship';
  status: 'active' | 'suspended';
  avatar?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'student' | 'expert' | 'system';
  senderName: string;
  text: string;
  timestamp: string;
  attachment?: {
    name: string;
    type: 'image' | 'pdf';
    previewUrl?: string;
  };
}

export interface SessionSummary {
  notes: string;
  keyTakeaways: string[];
  recommendations: string[];
}

export interface Consultation {
  id: string;
  studentId: string;
  studentName: string;
  expertId: string;
  expertName: string;
  expertAvatar: string;
  expertQualification: string;
  subject: SubjectCategory;
  topic: string;
  description: string;
  method: ConnectionMethod;
  status: 'pending' | 'accepted' | 'active' | 'upcoming' | 'completed' | 'rejected';
  scheduledFor?: string;
  paymentModel: PaymentModel;
  durationMinutes: number;
  expertAmount: number;
  platformFee: number;
  totalAmount: number;
  createdAt: string;
  rating?: number;
  review?: string;
  messages: ChatMessage[];
  summary?: SessionSummary;
}

export interface DoubtAnalysis {
  subject: SubjectCategory;
  topic: string;
  difficultyLevel: 'Foundational' | 'Intermediate' | 'Advanced';
  requiredExpertise: string;
  preliminaryExplanation: string;
  keyConcepts: string[];
  confidence: number;
}

export interface ReportItem {
  id: string;
  reporterName: string;
  reporterRole: 'Student' | 'Expert';
  reportedUserName: string;
  reportedUserId: string;
  reason: string;
  details: string;
  status: 'Open' | 'Resolved' | 'Dismissed';
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  studentId: string;
  expertId?: string;
  description: string;
  amountInr: number;
  platformFee: number;
  method: string;
  status: 'paid';
  createdAt: string;
}

export type AppScreen =
  | 'landing'
  | 'auth'
  | 'student-home'
  | 'find-expert'
  | 'instant-sos'
  | 'consultation-room'
  | 'student-sessions'
  | 'student-profile'
  | 'payments'
  | 'expert-dashboard'
  | 'expert-onboarding'
  | 'admin-dashboard';
