import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '@/services/firebase';
import { seedInitialData } from '@/services/dataService';
import type { User } from '@/types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (name: string, email: string, password: string, farmName: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

function toUser(fb: FirebaseUser): User {
  return {
    id: fb.uid,
    name: fb.displayName ?? fb.email?.split('@')[0] ?? 'Farmer',
    email: fb.email ?? '',
    farmName: 'My Farm',
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const unsub = onAuthStateChanged(auth, fb => {
      if (!mounted) return;
      setUser(fb ? toUser(fb) : null);
      setIsLoading(false);
    });
    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  async function login(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(auth, email, password);
  }

  async function register(name: string, email: string, password: string, farmName: string): Promise<void> {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name || farmName });
    await seedInitialData();
  }

  async function logout(): Promise<void> {
    await signOut(auth);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
