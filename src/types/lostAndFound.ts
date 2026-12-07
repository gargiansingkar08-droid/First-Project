export type ItemCategory =
  | 'Bags & Packs'
  | 'Electronics'
  | 'Keys & IDs'
  | 'Drinkware'
  | 'Eyewear & Apparel'
  | 'Books & Study'
  | 'Other';

export type ItemStatus = 'Available' | 'Claim Pending' | 'Returned';

export interface ChatMessage {
  id: string;
  sender: 'owner' | 'finder' | 'system';
  text: string;
  timestamp: string;
  topicBlocked?: boolean;
}

export interface FoundItem {
  id: string;
  title: string;
  category: ItemCategory;
  color: string;
  brandOrMarks: string;
  description: string;
  locationFound: string;
  dropoffDesk: string;
  dateFound: string;
  status: ItemStatus;
  imageUrl?: string;
  finderName: string;
  verificationQuestion: string;
  claimInfo?: {
    claimantName: string;
    submittedAt: string;
    verificationSummary?: string;
  };
  chatMessages?: ChatMessage[];
  chatClosed?: boolean;
  maxUserMessages?: number;
}

export interface VisionMetadata {
  visualSummary: string;
  detectedCategory: ItemCategory;
  visualAttributes: string[];
  appendedSearchClause: string;
}

export interface SemanticMatch {
  itemId: string;
  similarityScore: number;
  matchStrength: 'Strong Match' | 'Possible Match' | 'Related Item';
  reasoning: string;
  matchedAttributes: string[];
  item: FoundItem;
}

export interface SemanticSearchResponse {
  originalQuery: string;
  enrichedQuery: string;
  visionMetadata: VisionMetadata | null;
  queryInterpretation: string;
  matches: SemanticMatch[];
}

export interface PickupDesk {
  name: string;
  building: string;
  room: string;
  hours: string;
  phone: string;
}

export interface OwnershipVerificationResponse {
  verified: boolean;
  reason: string;
  item?: FoundItem;
}

export interface FinderChatResponse {
  topicAllowed: boolean;
  reply: string;
  item: FoundItem;
}
