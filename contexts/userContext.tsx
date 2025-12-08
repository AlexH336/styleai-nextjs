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