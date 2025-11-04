import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'buyer' | 'breeder' | 'admin';

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: UserRole;
}

export interface Listing {
  id: string;
  breederId: string;
  breed: string;
  age: number; // in months
  price: number;
  imageUrls: string[];
  healthInfo: {
    vaccinated: boolean;
    dewormed: boolean;
    notes?: string;
  };
  status: 'available' | 'pending' | 'sold';
  createdAt: Timestamp;
  name: string;
  description: string;
}

export interface Order {
  id: string;
  listingId: string;
  buyerId: string;
  sellerId: string;
  orderDate: Timestamp;
  totalAmount: number;
}
