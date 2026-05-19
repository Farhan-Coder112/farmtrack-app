import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from '@/types';
import { seedInitialData } from '@/services/dataService';

const USER_KEY = 'farmtrack_auth_user';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (name: string, email: string, password: string, farmName: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(USER_KEY);
        if (raw) setUser(JSON.parse(raw));
      } catch {}
      setIsLoading(false);
    })();
  }, []);

  async function login(email: string, password: string): Promise<void> {
    if (!email.includes('@')) throw new Error('Invalid email address');
    if (password.length < 6) throw new Error('Password must be at least 6 characters');
    const newUser: User = {
      id: Date.now().toString(),
      name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      email,
      farmName: 'My Farm',
    };
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(newUser));
    await seedInitialData();
    setUser(newUser);
  }

  async function register(name: string, email: string, password: string, farmName: string): Promise<void> {
    if (!email.includes('@')) throw new Error('Invalid email address');
    if (password.length < 6) throw new Error('Password must be at least 6 characters');
    if (!name.trim()) throw new Error('Name is required');
    const newUser: User = { id: Date.now().toString(), name, email, farmName };
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(newUser));
    await seedInitialData();
    setUser(newUser);
  }

  async function logout(): Promise<void> {
    await AsyncStorage.removeItem(USER_KEY);
    setUser(null);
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
