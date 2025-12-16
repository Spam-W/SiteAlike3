import { Tag } from './tag';
export type SiteStatus = 'pending' | 'active' | 'flagged' | 'deleted';
export type SiteRating = 'safe' | 'questionable' | 'explicit';
export interface Site {
    id: string;
    url: string;
    title: string;
    description?: string;
    screenshots: {
        full?: string;
        thumbnail?: string;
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
    tags: string[];
    rating?: SiteRating;
}
export interface SiteUpdateInput {
    title?: string;
    description?: string;
    tags?: string[];
    status?: SiteStatus;
    rating?: SiteRating;
}
//# sourceMappingURL=site.d.ts.map