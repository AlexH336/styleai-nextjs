"use client";

import { useState, useEffect } from "react";
import { User, Settings, LogOut, Crown, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import SettingsModal from "./SettingsModal";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { signout } from "@/app/(auth)/actions";
import { useProfile } from "@/contexts/userContext";
import Image from "next/image";

interface UserProfileProps {
  isCollapsed: boolean;
  user: SupabaseUser;
}

export default function UserProfile({ isCollapsed, user }: UserProfileProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const router = useRouter();
  const profile = useProfile();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-user-profile]')) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [isOpen]);

  // Safety check - should never happen due to server-side redirect
  if (!user) {
    return null;
  }

  return (
    <div className="relative p-3 border-t border-gray-200/50 dark:border-slate-700/50" data-user-profile>
      {/* Profile Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full bg-gray-100/50 dark:bg-slate-800/50 hover:bg-gray-200/50 dark:hover:bg-slate-700/50 rounded-xl p-3 flex items-center gap-3 transition-all"
      >
        {/* Avatar */}
        <div className="w-9 h-9 rounded-full bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white font-semibold text-sm shrink-0 overflow-hidden">
          {profile.avatar_url ? (
            <Image 
              src={profile.avatar_url} 
              alt="Profile Picture" 
              width={36} 
              height={36} 
              className="w-full h-full object-cover" 
            />
          ) : (
            user.email?.charAt(0).toUpperCase() || "?"
          )}
        </div>

        {!isCollapsed && (
          <>
            {/* User Info */}
            <div className="flex-1 text-left">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {user.email}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                Free Plan
              </p>
            </div>

            {/* Dropdown Icon */}
            <ChevronDown
              className={`w-4 h-4 text-gray-500 dark:text-gray-400 transition-transform ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </>
        )}
      </motion.button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && !isCollapsed && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full left-3 right-3 mb-2 bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl rounded-xl shadow-lg border border-gray-200/50 dark:border-slate-700/50 overflow-hidden"
          >
            {/* Upgrade Button (always show for now - will check isPremium from users table later) */}
            <button
              onClick={() => {
                router.push('/pricing');
                setIsOpen(false);
              }}
              className="w-full px-4 py-3 flex items-center gap-3 hover:bg-linear-to-r hover:from-cyan-50 hover:to-blue-50 dark:hover:from-cyan-900/30 dark:hover:to-blue-900/30 transition-all border-b border-gray-200/50 dark:border-slate-700/50"
            >
              <Crown className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                Upgrade to Premium
              </span>
            </button>

            {/* Profile */}
            <button
              onClick={() => {
                // Navigate to profile page (create later)
                setIsOpen(false);
              }}
              className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-gray-100 dark:hover:bg-slate-700/50 transition-all"
            >
              <User className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              <span className="text-sm text-gray-700 dark:text-gray-300">Profile</span>
            </button>

            {/* Settings */}
            <button
              onClick={() => {
                setIsSettingsOpen(true);
                setIsOpen(false);
              }}
              className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-gray-100 dark:hover:bg-slate-700/50 transition-all"
            >
              <Settings className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              <span className="text-sm text-gray-700 dark:text-gray-300">Settings</span>
            </button>

            {/* Logout */}
            <button
              onClick={() => {
                // Handle logout (implement later with Supabase)
                signout();
                setIsOpen(false);
              }}
              className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all border-t border-gray-200/50 dark:border-slate-700/50"
            >
              <LogOut className="w-4 h-4 text-red-500" />
              <span className="text-sm text-red-600 dark:text-red-400">Log Out</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)}/>
    </div>
  );
}
