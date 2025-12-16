// ===== Site Types =====

import { Tag } from './tag.js';

export type SiteStatus = 'pending' | 'approved' | 'rejected' | 'active' | 'flagged' | 'deleted';
export type SiteRating = 'safe' | 'questionable' | 'explicit';

export interface Site {
  id: string;
  url: string;
  name: string;
  title?: string;
  description?: string;
  screenshotUrl?: string;
  thumbnailUrl?: string;
  screenshots?: {
    full?: string;      // CloudFront URL for full screenshot
    thumbnail?: string; // CloudFront URL for thumbnail
  };
  tags: Tag[];
  tagCount?: number;
  status: SiteStatus;
  rating: SiteRating;
  viewCount?: number;
  favoritesCount?: number;
  stats?: {
    views: number;
    favorites: number;
  };
  submittedBy?: {
    id: string;
    username: string;
  };
  createdAt: string;
  updatedAt: string;
}

// Alias for list views with less data
export type SiteListItem = Site;

export interface SiteInput {
  url: string;
  name?: string;
  title?: string;
  description?: string;
  tagIds?: string[];  // Tag IDs
  tags?: string[];    // Tag slugs
  rating?: SiteRating;
}

export interface SiteUpdateInput {
  name?: string;
  title?: string;
  description?: string;
  tagIds?: string[];
  tags?: string[];
  status?: SiteStatus;
  rating?: SiteRating;
}
