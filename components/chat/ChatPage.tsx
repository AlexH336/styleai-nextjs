"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import Sidebar from "./Sidebar";
import ChatWindow from "./ChatWindow";
import MobileChatHeader from "./MobileChatHeader";
import type { User } from "@supabase/supabase-js";
import { type Message, type Conversation, type ChatMode, getUserConversations, getConversationHistory, sendMessage, deleteConversation, generateTitleForConversation } from "@/app/chat/actions";

interface ChatPageProps {
  user: User;
  conversations: Conversation[];
}

export default function ChatPage({ user, conversations }: ChatPageProps) {


  // Currently active chat ID
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  // Sidebar collapsed state (for mobile)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  // Mobile sidebar visibility
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [conversationsList, setConversations] = useState<Conversation[]>(conversations);
  const [messages, setMessages] = useState<Message[]>([]);
  const activeChat = conversationsList.find(chat => chat.id === activeChatId) || null;

  useEffect(() => {
    if (!activeChatId) {
      setMessages([])
      return;
    }
    const fetchMessages = async () => {
      const history = await getConversationHistory(activeChatId);
      setMessages(history);
    }
    fetchMessages();
  }, [activeChatId]);

  useEffect(() => {
    const checkMobile = () => {
      setIsSidebarCollapsed(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleSendMessage = async (content: string, mode?: ChatMode) => {
    const tempMessage: Message = {
      id: `temp-${Date.now()}`,
      conversation_id: activeChatId || '',
      role: "user",
      content,
      created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, tempMessage]);
    try {
      const {conversationId} = await sendMessage(activeChatId, content, mode);
      
      // Only runs for NEW conversations (first message only)
      if (!activeChatId) {
        setActiveChatId(conversationId);
        const updatedConversations = await getUserConversations(user.id);
        setConversations(updatedConversations);
        
        // Fire-and-forget: generate title in background
        handleGenerateTitle(conversationId, content);
      }
      
      const updatedMessages = await getConversationHistory(conversationId);
      setMessages(updatedMessages);
    } catch (error) {
      setMessages(prev => prev.filter(m => m.id !== tempMessage.id));
      console.error("Error sending message:", error);
    }
  }

  const handleGenerateTitle = async (conversationId: string, firstMessage: string) => {
    await generateTitleForConversation(conversationId, firstMessage);
    const updatedConversations = await getUserConversations(user.id);
    setConversations(updatedConversations);
  };
  const handleNewChat = () => {
    setActiveChatId(null);
    setMessages([]);
  }

  const handleSelectChat = (chatId: string) => {
    setActiveChatId(chatId);
  }

  const handleDeleteChat = async (chatId: string) => {
    try {
      await deleteConversation(chatId);
      setConversations(prev => prev.filter(c => c.id !== chatId));
      if (activeChatId === chatId) {
        setActiveChatId(null);
        setMessages([]);
      }
    } catch (error) {
      console.error("Error deleting conversation:", error);
    }
  }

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
                conversations={conversationsList}
                activeChatId={activeChatId}
                onNewChat={handleNewChat}
                onSelectChat={handleSelectChat}
                onDeleteChat={handleDeleteChat}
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
          conversations={conversationsList}
          activeChatId={activeChatId}
          onNewChat={handleNewChat}
          onSelectChat={handleSelectChat}
          onDeleteChat={handleDeleteChat}
          isCollapsed={isSidebarCollapsed}
          user={user}
        />
      </div>

      {/* Main Chat Window */}
      <div className="flex-1 relative z-10 flex flex-col pt-14 md:pt-0">
        <ChatWindow
          messages={messages}
          onSendMessage={handleSendMessage}
          chatTitle={activeChat?.title || "New Chat"}
        />
      </div>
    </div>
  );
}
