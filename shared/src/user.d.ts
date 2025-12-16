export type UserRole = 'user' | 'moderator' | 'admin';
export interface User {
    id: string;
    cognitoId: string;
    username: string;
    email: string;
    avatarUrl?: string;
    role: UserRole;
    createdAt: string;
    updatedAt: string;
}
export interface UserProfile {
    id: string;
    username: string;
    avatarUrl?: string;
    role: UserRole;
    stats: {
        sitesSubmitted: number;
        favorites: number;
        savedSearches: number;
    };
    createdAt: string;
}
export interface UserPreferences {
    blacklistedTags: string[];
    defaultRating: 'safe' | 'questionable' | 'all';
    resultsPerPage: number;
}
//# sourceMappingURL=user.d.ts.map