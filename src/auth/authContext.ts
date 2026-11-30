import { createContext, useContext } from 'react';
import type { User } from '@supabase/supabase-js';

export interface AuthState {
  user: User | null; // null = not logged in
  isLoading: boolean; // true while we check if someone is already logged in
}

export const AuthContext = createContext<AuthState>({ user: null, isLoading: true });

// Any component can call useAuth() to find out who is logged in.
export function useAuth() {
  return useContext(AuthContext);
}
