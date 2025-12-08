"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import Sidebar from "./Sidebar";
import ChatWindow from "./ChatWindow";
import MobileChatHeader from "./MobileChatHeader";
import type { User } from "@supabase/supabase-js";

// Message type definition
export interface Message {
  id: string;
  sender: "user" | "ai";
  content: string;
  timestamp: string;
}

// Chat conversation type
export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}

interface ChatPageProps {
  user: User;
}

export default function ChatPage({ user }: ChatPageProps) {
  // State for all chats (later will come from database)
  const [chats, setChats] = useState<Chat[]>([
    {
      id: "welcome-chat",
      title: "New Conversation",
      messages: [
        {
          id: "1",
          sender: "ai",
          content: "Hello! I'm your AI fashion stylist. I can help you find the perfect outfit, discover new styles, or answer any fashion questions. What are you looking for today?",
          timestamp: new Date().toISOString(),
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ]);

  // Currently active chat ID
  const [activeChatId, setActiveChatId] = useState<string>("welcome-chat");
  
  // Sidebar collapsed state (for mobile)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  // Mobile sidebar visibility
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Get active chat
  const activeChat = chats.find(chat => chat.id === activeChatId);

  // Detect mobile viewport
  useEffect(() => {
    const checkMobile = () => {
      setIsSidebarCollapsed(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Add new message to active chat
  const addMessage = (content: string, sender: "user" | "ai") => {
    const newMessage: Message = {
      id: Date.now().toString(),
      sender,
      content,
      timestamp: new Date().toISOString(),
    };

    setChats(prevChats =>
      prevChats.map(chat =>
        chat.id === activeChatId
          ? {
              ...chat,
              messages: [...chat.messages, newMessage],
              updatedAt: new Date().toISOString(),
              // Update title from first user message
              title: chat.title === "New Conversation" && sender === "user" 
                ? content.slice(0, 50) + (content.length > 50 ? "..." : "")
                : chat.title
            }
          : chat
      )
    );
  };

  // Create new chat
  const createNewChat = () => {
    const newChat: Chat = {
      id: `chat-${Date.now()}`,
      title: "New Conversation",
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: "ai",
          content: "Hello! I'm your AI fashion stylist. How can I help you today?",
          timestamp: new Date().toISOString(),
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setChats(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setIsMobileSidebarOpen(false);
  };

  // Switch to different chat
  const switchChat = (chatId: string) => {
    setActiveChatId(chatId);
    setIsMobileSidebarOpen(false);
  };

  // Delete chat
  const deleteChat = (chatId: string) => {
    setChats(prev => prev.filter(chat => chat.id !== chatId));
    
    // If deleted chat was active, switch to first available
    if (chatId === activeChatId && chats.length > 1) {
      const remainingChats = chats.filter(chat => chat.id !== chatId);
      setActiveChatId(remainingChats[0].id);
    }
  };

  return (
    <div className="flex h-screen bg-linear-to-br from-slate-50 via-cyan-50/30 to-blue-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950/50 overflow-hidden">
      {/* Animated background particles */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute inset-0 opacity-30 dark:opacity-20"
          animate={{
            background: [
              "radial-gradient(circle at 0% 0%, rgba(6, 182, 212, 0.1) 0%, transparent 50%)",
              "radial-gradient(circle at 100% 100%, rgba(59, 130, 246, 0.1) 0%, transparent 50%)",
              "radial-gradient(circle at 0% 100%, rgba(6, 182, 212, 0.1) 0%, transparent 50%)",
              "radial-gradient(circle at 100% 0%, rgba(59, 130, 246, 0.1) 0%, transparent 50%)",
              "radial-gradient(circle at 0% 0%, rgba(6, 182, 212, 0.1) 0%, transparent 50%)",
            ],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      </div>

      {/* Mobile Header */}
      <MobileChatHeader
        onMenuClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        chatTitle={activeChat?.title || "New Chat"}
      />

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileSidebarOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
            />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 z-50 md:hidden"
            >
              <Sidebar
                chats={chats}
                activeChatId={activeChatId}
                onNewChat={createNewChat}
                onSelectChat={switchChat}
                onDeleteChat={deleteChat}
                isCollapsed={false}
                user={user}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <div className="hidden md:block relative z-10">
        <Sidebar
          chats={chats}
          activeChatId={activeChatId}
          onNewChat={createNewChat}
          onSelectChat={switchChat}
          onDeleteChat={deleteChat}
          isCollapsed={isSidebarCollapsed}
          user={user}
        />
      </div>

      {/* Main Chat Window */}
      <div className="flex-1 relative z-10 flex flex-col pt-14 md:pt-0">
        <ChatWindow
          messages={activeChat?.messages || []}
          onSendMessage={addMessage}
          chatTitle={activeChat?.title || "New Chat"}
        />
      </div>
    </div>
  );
}
