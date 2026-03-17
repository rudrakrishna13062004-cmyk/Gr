export type Role = 'client' | 'provider' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  role: Role;
  createdAt: any; // Firestore Timestamp
  providerProfile?: {
    category: string;
    skills: string[];
    hourlyRate: number;
    rating: number;
    reviewCount: number;
    isVerified: boolean;
    location: string;
  };
}

export interface ServiceCategory {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  isActive: boolean;
}

export interface Booking {
  id: string;
  clientId: string;
  clientName?: string;
  providerId: string;
  providerName?: string;
  serviceCategory?: string;
  status: 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  scheduledAt: any; // Firestore Timestamp
  address?: string;
  notes?: string;
  estimatedPrice?: number;
  createdAt: any;
  updatedAt?: any;
}

export interface Review {
  id: string;
  bookingId: string;
  clientId: string;
  clientName?: string;
  providerId: string;
  rating: number;
  comment?: string;
  createdAt: any;
}

export interface Message {
  id: string;
  bookingId: string;
  senderId: string;
  text: string;
  createdAt: any;
}
