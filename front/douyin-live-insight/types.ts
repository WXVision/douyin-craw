export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  LIVE_MONITOR = 'LIVE_MONITOR',
  ANALYTICS = 'ANALYTICS',
  LEADS = 'LEADS',
  SETTINGS = 'SETTINGS',
}

export type Language = 'zh' | 'en';

export enum IntentLevel {
  HIGH = 'HIGH',     // Ready to buy (e.g., "How much?")
  MEDIUM = 'MEDIUM', // Asking details (e.g., "Is this cotton?")
  LOW = 'LOW',       // Casual chat (e.g., "Host is pretty")
  SPAM = 'SPAM'      // Noise
}

export interface Comment {
  id: string;
  username: string;
  avatarUrl: string;
  content: string;
  timestamp: number;
  intentLevel: IntentLevel;
  keywords: string[];
}

export interface Lead {
  id: string;
  username: string;
  lastComment: string;
  score: number; // 0-100
  status: 'NEW' | 'CONTACTED' | 'CONVERTED' | 'DISMISSED';
  detectedAt: number;
}

export interface StreamStats {
  viewerCount: number;
  likeCount: number;
  commentCount: number;
  leadCount: number;
}

export interface LiveRoom {
  id: string;
  title: string;
  streamerName: string;
  coverUrl: string;
  status: 'LIVE' | 'ENDED' | 'PAUSED' | 'ERROR';
  startTime: number;
  viewerCount: number;
  leadsFound: number; // The key differentiator metric
  intentScore: number; // AI calculated heat 0-10
  tags: string[];
}