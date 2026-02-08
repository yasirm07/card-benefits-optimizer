export interface User {
  id: string;
  email: string;
  name: string | null;
  googleId: string | null;
}

export interface Card {
  id: string;
  userId: string;
  cardType: CardType;
  lastFour?: string;
  nickname?: string;
  addedAt: string;
  isActive: boolean;
}

export enum CardType {
  CAPITAL_ONE_VENTURE_X = 'CAPITAL_ONE_VENTURE_X',
  AMEX_GOLD = 'AMEX_GOLD',
}

export interface Opportunity {
  id: string;
  userId: string;
  emailRecordId: string;
  type: OpportunityType;
  status: OpportunityStatus;
  priority: Priority;
  details: any;
  estimatedValue?: number;
  currency?: string;
  viewedAt?: string;
  dismissedAt?: string;
  actionTakenAt?: string;
  userNotes?: string;
  createdAt: string;
  updatedAt: string;
  emailRecord?: {
    subject?: string;
    sender?: string;
    receivedDate: string;
    snippet?: string;
  };
}

export enum OpportunityType {
  FLIGHT_DELAY_PROTECTION = 'FLIGHT_DELAY_PROTECTION',
  DINING_OPTIMIZATION = 'DINING_OPTIMIZATION',
  TRAVEL_POINTS_OPTIMIZATION = 'TRAVEL_POINTS_OPTIMIZATION',
}

export enum OpportunityStatus {
  NEW = 'NEW',
  VIEWED = 'VIEWED',
  ACTION_TAKEN = 'ACTION_TAKEN',
  DISMISSED = 'DISMISSED',
  EXPIRED = 'EXPIRED',
}

export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}
