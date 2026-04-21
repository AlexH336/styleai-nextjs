"use client";

import { useRef, useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import type { UIMessage } from "ai";
import { type ChatMode } from "@/app/chat/actions";
import MessageBubble from "./MessageBubble";
import ThinkingIndicator from "./ThinkingIndicator";
import ChatInput from "./ChatInput";
import StylePicker from "./StylePicker";
import { Sparkles, X } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ChatWindowProps {
  messages: UIMessage[];
  onSendMessage: (content: string, mode?: ChatMode) => void;
  chatTitle?: string;
  isLoading?: boolean;
  showStylePicker?: boolean;
  onStylePickerComplete?: (embeddingTexts: string[]) => Promise<void>;
  onStylePickerSkip?: () => void;
  inputDisabled?: boolean;
  conversationId?: string;
  userId: string;
  hasInteractions?: boolean;
}

export default function ChatWindow({ messages, onSendMessage, isLoading, showStylePicker, onStylePickerComplete, onStylePickerSkip, inputDisabled, conversationId, userId, hasInteractions }: ChatWindowProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const showColdStartBanner = !hasInteractions && !bannerDismissed && messages.length > 0;

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex flex-col h-full">
      {/* Messages Area */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="py-6">
            <div className="max-w-3xl mx-auto px-4 md:px-6 space-y-6">
              {/* Welcome Message */}
              {messages.length === 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                  className="text-center space-y-6 py-12"
                >
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/30">
                    <Sparkles className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                      Your AI Fashion Stylist
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400">
                      I can help you discover your perfect style, find outfit combinations, or answer any fashion questions!
                    </p>
                  </div>

                  {/* Style Picker or Suggestion Chips */}
                  <AnimatePresence mode="wait">
                    {showStylePicker && onStylePickerComplete && onStylePickerSkip ? (
                      <StylePicker
                        key="style-picker"
                        onComplete={onStylePickerComplete}
                        onSkip={onStylePickerSkip}
                      />
                    ) : (
                      <motion.div
                        key="suggestion-chips"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex flex-wrap gap-3 justify-center pt-4"
                      >
                        {[
                          "Find me summer dresses under €80",
                          "Help me style black jeans",
                          "What's trending this season?",
                          "Suggest a formal outfit for a wedding",
                        ].map((suggestion, index) => (
                          <motion.button
                            key={index}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                              delay: index * 0.05,
                              duration: 0.2,
                              ease: [0.25, 0.1, 0.25, 1],
                            }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => onSendMessage(suggestion)}
                            className="px-4 py-2 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border border-gray-200 dark:border-slate-700 rounded-full text-sm text-gray-700 dark:text-gray-300 hover:bg-linear-to-r hover:from-cyan-50 hover:to-blue-50 dark:hover:from-cyan-900/30 dark:hover:to-blue-900/30 hover:border-cyan-300 dark:hover:border-cyan-700 transition-all"
                          >
                            {suggestion}
                          </motion.button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}

              {/* Cold-start banner — shown until user has liked/clicked a product */}
              <AnimatePresence>
                {showColdStartBanner && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                    className="flex items-start gap-3 px-4 py-3 rounded-xl bg-cyan-50 dark:bg-cyan-900/20 border border-cyan-200 dark:border-cyan-800 text-sm text-cyan-800 dark:text-cyan-300"
                  >
                    <Sparkles className="w-4 h-4 mt-0.5 shrink-0" />
                    <span className="flex-1">Like or click products to teach StyleAI your taste — recommendations improve with every interaction.</span>
                    <button
                      onClick={() => setBannerDismissed(true)}
                      aria-label="Dismiss"
                      className="shrink-0 p-0.5 rounded hover:bg-cyan-100 dark:hover:bg-cyan-800 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Message List */}
              <AnimatePresence mode="popLayout">
                {messages.map((message, index) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    isFirst={index === 0}
                    isLast={index === messages.length - 1}
                    isLoading={isLoading}
                    conversationId={conversationId}
                    userId={userId}
                    hasInteractions={hasInteractions}
                  />
                ))}
              </AnimatePresence>

              {/* Thinking indicator during server processing — before the first SSE event arrives */}
              <AnimatePresence>
                {isLoading && messages.length > 0 && messages.at(-1)?.role === 'user' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                    className="flex items-start gap-3 w-full"
                  >
                    <div className="w-8 h-8 rounded-full bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <ThinkingIndicator />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Scroll anchor */}
              <div ref={messagesEndRef} />
            </div>
          </div>
        </ScrollArea>
      </div>

      {/* Input Area */}
      <ChatInput onSendMessage={onSendMessage} disabled={inputDisabled} />
    </div>
  );
}
