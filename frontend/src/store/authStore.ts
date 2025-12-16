import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { signIn, signOut, signUp, getCurrentUser, fetchAuthSession } from 'aws-amplify/auth';
import { UserRole } from '@shared/user';
import { userService } from '@/services/userService';

interface AuthUser {
  id: string;
  cognitoId: string;
  username: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
}

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  token: string | null;
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, username: string) => Promise<void>;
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
      token: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          await signIn({ username: email, password });
          await get().checkAuth();
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (email: string, password: string, username: string) => {
        set({ isLoading: true });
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
          set({ isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        try {
          await signOut();
        } catch {
          // Ignore sign out errors
        }
        set({ user: null, isAuthenticated: false, token: null });
      },

      checkAuth: async () => {
        set({ isLoading: true });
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
