import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { signIn, signOut, signUp, getCurrentUser, fetchAuthSession } from 'aws-amplify/auth';
import { userService } from '@/services/userService';
import { USE_MOCK_DATA, mockUserProfile } from '@/services/mockData';

interface AuthUser {
  id: string;
  cognitoId: string;
  username: string;
  email: string;
  role: 'user' | 'moderator' | 'admin';
  avatarUrl?: string;
}

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loading: boolean;
  error: string | null;
  token: string | null;
  
  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, username: string) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  getToken: () => Promise<string | null>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,
      loading: false,
      error: null,
      token: null,

      login: async (email: string, password: string): Promise<boolean> => {
        set({ loading: true, error: null });
        
        // Mock mode - simulate login
        if (USE_MOCK_DATA) {
          set({
            loading: false,
            isAuthenticated: true,
            user: {
              id: mockUserProfile.id,
              cognitoId: 'mock-cognito-id',
              username: mockUserProfile.username,
              email: mockUserProfile.email,
              role: mockUserProfile.role,
              avatarUrl: mockUserProfile.avatarUrl,
            },
            token: 'mock-token',
          });
          return true;
        }
        
        try {
          await signIn({ username: email, password });
          await get().checkAuth();
          set({ loading: false });
          return true;
        } catch (error) {
          set({ loading: false, error: (error as Error).message });
          return false;
        }
      },

      register: async (email: string, password: string, username: string): Promise<boolean> => {
        set({ loading: true, error: null });
        
        // Mock mode - simulate registration
        if (USE_MOCK_DATA) {
          set({ loading: false });
          return true;
        }
        
        try {
          await signUp({
            username: email,
            password,
            options: {
              userAttributes: {
                email,
                name: username,
              },
            },
          });
          // User needs to verify email before logging in
          set({ loading: false });
          return true;
        } catch (error) {
          set({ loading: false, error: (error as Error).message });
          return false;
        }
      },

      logout: async () => {
        if (USE_MOCK_DATA) {
          set({ user: null, isAuthenticated: false, token: null });
          return;
        }
        
        try {
          await signOut();
        } catch {
          // Ignore sign out errors
        }
        set({ user: null, isAuthenticated: false, token: null });
      },

      checkAuth: async () => {
        set({ isLoading: true });
        
        // Mock mode - auto-login with mock user
        if (USE_MOCK_DATA) {
          set({
            user: {
              id: mockUserProfile.id,
              cognitoId: 'mock-cognito-id',
              username: mockUserProfile.username,
              email: mockUserProfile.email,
              role: mockUserProfile.role,
              avatarUrl: mockUserProfile.avatarUrl,
            },
            isAuthenticated: true,
            isLoading: false,
            token: 'mock-token',
          });
          return;
        }
        
        try {
          const cognitoUser = await getCurrentUser();
          const session = await fetchAuthSession();
          const token = session.tokens?.idToken?.toString() || null;
          
          // Fetch user profile from our backend
          const profile = await userService.getProfile(token!);
          
          set({
            user: {
              id: profile.id,
              cognitoId: cognitoUser.userId,
              username: profile.username,
              email: cognitoUser.signInDetails?.loginId || '',
              role: profile.role,
              avatarUrl: profile.avatarUrl,
            },
            isAuthenticated: true,
            isLoading: false,
            token,
          });
        } catch {
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            token: null,
          });
        }
      },

      getToken: async () => {
        if (USE_MOCK_DATA) {
          return 'mock-token';
        }
        
        try {
          const session = await fetchAuthSession();
          return session.tokens?.idToken?.toString() || null;
        } catch {
          return null;
        }
      },
    }),
    {
      name: 'sitealike-auth',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
