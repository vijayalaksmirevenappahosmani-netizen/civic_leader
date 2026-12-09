import type { Timestamp } from 'firebase/firestore';

export const DEPARTMENTS = [
  'Transportation & Streets',
  'Parks & Open Space',
  'Public Safety',
  'Housing & Zoning',
  'Sanitation & Utilities',
  'Civic Services',
] as const;

export type Department = (typeof DEPARTMENTS)[number];

export const IMPACT_SCOPES = ['Neighborhood', 'District', 'Citywide'] as const;
export type ImpactScope = (typeof IMPACT_SCOPES)[number];

export const SUGGESTION_STATUSES = [
  'Submitted',
  'Under Review',
  'Planned',
  'In Progress',
  'Completed',
  'Declined',
] as const;
export type SuggestionStatus = (typeof SUGGESTION_STATUSES)[number];

export const TERMINAL_STATUSES: SuggestionStatus[] = ['Completed', 'Declined'];

export const NEIGHBORHOODS = [
  'Bengaluru Urban',
  'Mysuru',
  'Hubballi-Dharwad',
  'Mangaluru',
  'Belagavi',
  'Kalaburagi',
  'Shivamogga',
  'Tumakuru',
  'Udupi',
  'Ballari',
  'Davangere',
  'Statewide',
] as const;

export type Visibility = 'public' | 'private';
export type PortalLanguage = 'en' | 'kn';

/**
 * Validation constants synchronized verbatim with firebase-blueprint.json
 */
export const FIELD_LIMITS = {
  referenceCodePattern: /^(CC|KA)-[0-9]{4}-[A-Z0-9]{4,8}$/,
  titleMin: 6,
  titleMax: 120,
  descriptionMin: 15,
  descriptionMax: 2000,
  neighborhoodMin: 2,
  neighborhoodMax: 60,
  locationDetailMax: 140,
  authorDisplayNameMin: 1,
  authorDisplayNameMax: 60,
  officialResponseMax: 1500,
  officialResponderNameMax: 60,
  commentMin: 2,
  commentMax: 600,
} as const;

export interface Suggestion {
  id: string;
  referenceCode: string;
  title: string;
  description: string;
  department: Department;
  neighborhood: string;
  locationDetail?: string;
  impactScope: ImpactScope;
  status: SuggestionStatus;
  visibility: Visibility;
  authorId: string;
  authorDisplayName: string;
  endorsementCount: number;
  commentCount: number;
  officialResponse?: string;
  officialResponderName?: string;
  officialRespondedAt?: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface CommentRecord {
  id: string;
  suggestionId: string;
  parentVisibility: Visibility;
  parentAuthorId: string;
  authorId: string;
  authorName: string;
  authorRole: 'citizen' | 'staff';
  body: string;
  createdAt: Timestamp;
}

export interface UserPrivateProfile {
  uid: string;
  email: string;
  displayName: string;
  preferredNeighborhood?: string;
  emailUpdatesEnabled: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface AdminRecord {
  uid: string;
  department?: string;
  roleTitle: string;
  createdAt: Timestamp;
}

export type PortalMode = 'resident' | 'staff';
export type SortOption = 'most_endorsed' | 'newest' | 'recently_updated';
export type WorkspaceView = 'docket' | 'my_ledger' | 'staff_triage';
