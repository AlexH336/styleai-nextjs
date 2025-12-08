"use client";

import { Sparkles, Menu } from "lucide-react";
import { useTheme } from "../ThemeProvider";
import { Sun, Moon } from "lucide-react";
import { useState, useEffect } from "react";

interface MobileChatHeaderProps {
  onMenuClick: () => void;
  chatTitle: string;
}

export default function MobileChatHeader({ onMenuClick, chatTitle }: MobileChatHeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 h-14 bg-white/70 dark:bg-slate-900/70 backdrop-blur-lg border-b border-gray-200/50 dark:border-slate-700/50 z-30 md:hidden">
      <div className="flex items-center justify-between h-full px-4">
        {/* Menu Button */}
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Toggle menu"
        >
          <Menu className="w-5 h-5 text-gray-700 dark:text-gray-300" />
        </button>

        {/* Logo & Title */}
        <div className="flex items-center gap-2 flex-1 justify-center">
          <div className="w-7 h-7 rounded-lg bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-gray-900 dark:text-white text-sm truncate max-w-[150px]">
            {chatTitle}
          </span>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Toggle theme"
        >
          {mounted ? (
            theme === "light" ? (
              <Moon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            ) : (
              <Sun className="w-5 h-5 text-gray-300" />
            )
          ) : (
            <div className="w-5 h-5" />
          )}
        </button>
      </div>
    </div>
  );
}
