'use client';
import { createContext } from "react";
import { useContext } from "react";
import type { User } from "@supabase/supabase-js";

export const UserContext = createContext<UserContextType>({user: null});
interface UserContextType {
    user?: User | null;
}

export function UserProvider({ user, children }: { 
  user: User | null; 
  children: React.ReactNode
}) {
  return (
    <UserContext.Provider value={{ user }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  return context.user;
}

export const ProfileContext = createContext<ProfileContextType | null>(null);
interface ProfileContextType {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  gender?: string;
  age_range?: string;
  style_goals?: string[];
  style_vibes?: string[];
  color_palettes?: string[];
  budget_range?: string;
}

export function ProfileProvider({ profile, children }: { 
  profile: ProfileContextType | null; 
  children: React.ReactNode
}) {
  return (
    <ProfileContext.Provider value={ profile }>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const profile = useContext(ProfileContext);
  if (profile === null) {
    throw new Error("useProfile must be used within a ProfileProvider");
  }
  return profile;
}