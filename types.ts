export interface ServiceProvider {
  id: string;
  name: string;
  role: string;
  rating: number;
  completedJobs: number;
  hourlyRate: number;
  skills: string[];
  bio: string;
  avatar: string;
  verified: boolean;
  location?: string;
}

export interface Quote {
  id: string;
  providerId: string;
  clientId: string;
  serviceDescription: string;
  amount: number; // Base amount
  status: 'PENDING' | 'ACCEPTED_ESCROW' | 'WORK_COMPLETED' | 'FUNDS_RELEASED';
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface GroundingSource {
  title: string;
  uri: string;
  address?: string;
}

export interface MapPlace {
  title: string;
  uri: string;
  address?: string;
  rating?: string;
}

export interface MarketAnalysisResult {
  text: string;
  sources: GroundingSource[];
}

export interface MapResult {
  text: string;
  places: MapPlace[];
}

export interface AppNotification {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: number;
}

export enum AppView {
  HOME = 'HOME',
  SEARCH_RESULTS = 'SEARCH_RESULTS',
  PROVIDER_PROFILE = 'PROVIDER_PROFILE',
  ESCROW_DASHBOARD = 'ESCROW_DASHBOARD',
  AI_CONCIERGE = 'AI_CONCIERGE',
  PROVIDER_ONBOARDING = 'PROVIDER_ONBOARDING',
  PROVIDER_DASHBOARD = 'PROVIDER_DASHBOARD',
  LEGAL = 'LEGAL'
}