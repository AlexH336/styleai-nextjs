"use client";

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import type { UIMessage } from 'ai';
import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import Sidebar from "./Sidebar";
import ChatWindow from "./ChatWindow";
import MobileChatHeader from "./MobileChatHeader";
import type { User } from "@supabase/supabase-js";
import { type Conversation, type ChatMode, getUserConversations, getConversationHistory, deleteConversation } from "@/app/chat/actions";
import { saveStylePreferences } from '@/app/chat/actions';
interface ChatPageProps {
  user: User;
  conversations: Conversation[];
  hasStylePreferences: boolean;
  hasInteractions: boolean;
}

export default function ChatPage({ user, conversations, hasStylePreferences, hasInteractions }: ChatPageProps) {

  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [showStylePicker, setShowStylePicker] = useState(!hasStylePreferences);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [conversationsList, setConversations] = useState<Conversation[]>(conversations);
  const [selectedTool, setSelectedTool] = useState<ChatMode | null>(null);
  const [input, setInput] = useState('');

  const activeChat = conversationsList.find(chat => chat.id === activeChatId) || null;

  const activeChatIdRef = useRef<string | null>(null);
  const selectedToolRef = useRef<ChatMode | null>(null);
  const pendingImageRef = useRef<string | null>(null);
  useEffect(() => { activeChatIdRef.current = activeChatId; }, [activeChatId]);
  useEffect(() => { selectedToolRef.current = selectedTool; }, [selectedTool]);

  const transport = useMemo(() => new DefaultChatTransport({
    body: () => ({
      conversationId: activeChatIdRef.current,
      mode: selectedToolRef.current ?? 'general_chat',
      imageBase64: pendingImageRef.current,
    }),
    fetch: async (url: RequestInfo | URL, opts?: RequestInit) => {
      const response = await window.fetch(url, opts);
      const newId = response.headers.get('X-Conversation-Id');
      if (newId && !activeChatIdRef.current) setActiveChatId(newId);
      pendingImageRef.current = null;
      return response;
    },
  }), []);

  const { messages, setMessages, sendMessage, status } = useChat({
    transport,
    onFinish: async () => {
      const updatedConversations = await getUserConversations(user.id);
      setConversations(updatedConversations);
    },
  });

  const isLoading = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    if (!activeChatId) setMessages([]);
  }, [activeChatId, setMessages]);

  useEffect(() => {
    const checkMobile = () => {
      setIsSidebarCollapsed(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleSendMessage = (content: string, mode?: ChatMode, imageDataUrl?: string) => {
    if (mode) {
      setSelectedTool(mode);
      selectedToolRef.current = mode;
    }
    if (imageDataUrl) {
      pendingImageRef.current = imageDataUrl;
    }
    sendMessage({ text: content });
    setInput('');
  };

  const handleNewChat = () => {
    setActiveChatId(null);
    setMessages([]);
  };

  const handleSelectChat = async (chatId: string) => {
    setActiveChatId(chatId);
    const history = await getConversationHistory(chatId);
    console.log('[HISTORY]', JSON.stringify(history.map(m => ({
      role: m.role,
      hasProducts: !!m.products,
      productCount: m.products?.length ?? 0
    })), null, 2));
    const uiMessages: UIMessage[] = history.map(msg => ({
      id: msg.id,
      role: msg.role as 'user' | 'assistant',
      parts: (msg.products && msg.products.length > 0
        ? [
            { type: 'text', text: msg.content },
            { type: 'tool-searchProducts', toolCallId: `history-${msg.id}`, state: 'output-available', input: {}, output: { products: msg.products } }
          ]
        : [{ type: 'text', text: msg.content }]
      ) as UIMessage['parts']
    }));
    setMessages(uiMessages);
  };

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
  };

  const handleStylePickerComplete = async (embeddingTexts: string[]) => {
    await saveStylePreferences(user.id, embeddingTexts);
    console.log('[StylePicker] Selected embedding texts:', embeddingTexts);
    setShowStylePicker(false);
  };

  const handleStylePickerSkip = () => {
    setShowStylePicker(false);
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
          isLoading={isLoading}
          showStylePicker={showStylePicker && messages.length === 0}
          onStylePickerComplete={handleStylePickerComplete}
          onStylePickerSkip={handleStylePickerSkip}
          inputDisabled={showStylePicker && messages.length === 0}
          conversationId={activeChatId ?? undefined}
          userId={user.id}
          hasInteractions={hasInteractions}
        />
      </div>
    </div>
  );
}
