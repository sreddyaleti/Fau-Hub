export interface UserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface Accommodation {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  createdAt: string;
  imageUrl: string;
  category: string;
  beds: number;
  baths: number;
}

export interface MarketplaceItem {
  id: string;
  title: string;
  description: string;
  price: number;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  createdAt: string;
  imageUrl: string;
  category: string;
}

export interface ForumPost {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  createdAt: string;
  category: string;
}

export interface Presence {
  uid: string;
  lastSeen: any; // Timestamp
}
