import { createContext, useContext } from 'react';
import type { User } from '@supabase/supabase-js';

export interface AuthState {
  user: User | null; // null if logged out
  isLoading: boolean;
}

export const AuthContext = createContext<AuthState>({ user: null, isLoading: true });

export function useAuth() {
  return useContext(AuthContext);
}
