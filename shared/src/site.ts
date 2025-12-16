// ===== Site Types =====

import { Tag } from './tag';

export type SiteStatus = 'pending' | 'active' | 'flagged' | 'deleted';
export type SiteRating = 'safe' | 'questionable' | 'explicit';

export interface Site {
  id: string;
  url: string;
  title: string;
  description?: string;
  screenshots: {
    full?: string;      // CloudFront URL for full screenshot
    thumbnail?: string; // CloudFront URL for thumbnail
  };
  tags: Tag[];
  status: SiteStatus;
  rating: SiteRating;
  stats: {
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

export interface SiteInput {
  url: string;
  title: string;
  description?: string;
  tags: string[];  // Tag slugs
  rating?: SiteRating;
}

export interface SiteUpdateInput {
  title?: string;
  description?: string;
  tags?: string[];
  status?: SiteStatus;
  rating?: SiteRating;
}
