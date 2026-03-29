"use client";

import { Plus, MessageSquare, Trash2, Sparkles, Moon, Sun } from "lucide-react";
import { motion } from "motion/react";
import { type Conversation } from "@/app/chat/actions";
import UserProfile from "./UserProfile";
import { useTheme } from "../ThemeProvider";
import { useState, useEffect } from "react";
import type { User } from "@supabase/supabase-js";
import { ScrollArea } from "@/components/ui/scroll-area";

interface SidebarProps {
  conversations: Conversation[];
  activeChatId: string | null;
  onNewChat: () => void;
  onSelectChat: (chatId: string) => void;
  onDeleteChat: (chatId: string) => void;
  isCollapsed: boolean;
  user: User;
}

export default function Sidebar({
  conversations,
  activeChatId,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  isCollapsed,
  user,
}: SidebarProps) {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) return "Today";
    if (diffInHours < 48) return "Yesterday";
    if (diffInHours < 168) return "This Week";
    return "Older";
  };

  // Group conversations by date
  const groupedConversations = conversations.reduce((acc, conversation) => {
    const group = formatDate(conversation.updated_at);
    if (!acc[group]) acc[group] = [];
    acc[group].push(conversation);
    return acc;
  }, {} as Record<string, Conversation[]>);

  return (
    <motion.div
      initial={false}
      animate={{ width: isCollapsed ? 80 : 280 }}
      className="h-full bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border-r border-gray-200/50 dark:border-slate-700/50 flex flex-col shadow-lg"
    >
      {/* Header with Logo and Theme Toggle */}
      <div className="p-4 border-b border-gray-200/50 dark:border-slate-700/50">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-semibold text-gray-900 dark:text-white"
              >
                StyleAI
              </motion.span>
            )}
          </div>
          
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle theme"
          >
            {mounted ? (
              theme === "light" ? (
                <Moon className="w-4 h-4 text-gray-700 dark:text-gray-300" />
              ) : (
                <Sun className="w-4 h-4 text-gray-300" />
              )
            ) : (
              <div className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <motion.button
          onClick={onNewChat}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-linear-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white rounded-xl py-3 px-4 flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/30 dark:shadow-cyan-500/20 transition-all"
        >
          <Plus className="w-5 h-5" />
          {!isCollapsed && <span className="font-medium">New Chat</span>}
        </motion.button>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="px-3 space-y-4 py-1">
            {Object.entries(groupedConversations).map(([group, groupConversations]) => (
              <div key={group}>
                {!isCollapsed && (
                  <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 px-3 mb-2">
                    {group}
                  </h3>
                )}
                <div className="space-y-1">
                  {groupConversations.map((conversation) => (
                    <ChatHistoryItem
                      key={conversation.id}
                      conversation={conversation}
                      isActive={conversation.id === activeChatId}
                      isCollapsed={isCollapsed}
                      onSelect={() => onSelectChat(conversation.id)}
                      onDelete={() => onDeleteChat(conversation.id)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* User Profile */}
      <UserProfile isCollapsed={isCollapsed} user={user}/>
    </motion.div>
  );
}

function ChatHistoryItem({
  conversation,
  isActive,
  isCollapsed,
  onSelect,
  onDelete,
}: {
  conversation: Conversation;
  isActive: boolean;
  isCollapsed: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  return (
    <motion.div
      layout
      initial={false}
      transition={{ 
        duration: 0.15,
        ease: [0.4, 0, 0.2, 1], // Fast and smooth
      }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`group relative rounded-lg transition-colors duration-150 cursor-pointer ${
        isActive
          ? "bg-linear-to-r from-cyan-50 to-blue-50 dark:from-cyan-900/30 dark:to-blue-900/30 border border-cyan-200/50 dark:border-cyan-700/50"
          : "hover:bg-gray-100 dark:hover:bg-slate-800/50"
      }`}
    >
      <div onClick={onSelect} className="p-3 flex items-center gap-3">
        <MessageSquare
          className={`w-4 h-4 shrink-0 ${
            isActive
              ? "text-cyan-500 dark:text-cyan-400"
              : "text-gray-500 dark:text-gray-400"
          }`}
        />
        {!isCollapsed && (
          <span
            className={`text-sm flex-1 truncate ${
              isActive
                ? "text-cyan-700 dark:text-cyan-300 font-medium"
                : "text-gray-700 dark:text-gray-300"
            }`}
          >
            {conversation.title || "New Conversation"}
          </span>
        )}
      </div>
      
      {!isCollapsed && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-red-100 dark:hover:bg-red-900/30 transition-all"
          aria-label="Delete chat"
        >
          <Trash2 className="w-3.5 h-3.5 text-red-500" />
        </button>
      )}
    </motion.div>
  );
}



