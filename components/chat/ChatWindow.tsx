"use client";

import { useRef, useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Message } from "./ChatPage";
import MessageBubble from "./MessageBubble";
import ChatInput from "./ChatInput";
import { Sparkles } from "lucide-react";

interface ChatWindowProps {
  messages: Message[];
  onSendMessage: (content: string, sender: "user" | "ai") => void;
  chatTitle?: string;
}

export default function ChatWindow({ messages, onSendMessage }: ChatWindowProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isAITyping, setIsAITyping] = useState(false);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isAITyping]);

  // Handle sending a message
  const handleSendMessage = async (content: string) => {
    // Add user message
    onSendMessage(content, "user");
    
    // Show AI typing indicator
    setIsAITyping(true);

    // Simulate AI response (replace with actual API call later)
    setTimeout(() => {
      const aiResponses = [
        "I'd be happy to help you find the perfect outfit! Could you tell me more about the occasion?",
        "Great choice! Let me suggest some items that would work perfectly for that style.",
        "Based on your preferences, I think you'll love these recommendations. Would you like to see more options?",
        "That's a fantastic question! Here's what I recommend...",
        "I can definitely help with that! What's your budget range?",
      ];
      
      const randomResponse = aiResponses[Math.floor(Math.random() * aiResponses.length)];
      onSendMessage(randomResponse, "ai");
      setIsAITyping(false);
    }, 1500 + Math.random() * 1000); // Random delay between 1.5-2.5s
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 space-y-6">
        {/* Welcome Message (if only one message) */}
        {messages.length === 1 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            className="max-w-3xl mx-auto text-center space-y-6 py-12"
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
            
            {/* Suggestion Chips */}
            <div className="flex flex-wrap gap-3 justify-center pt-4">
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
                    ease: [0.25, 0.1, 0.25, 1]
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSendMessage(suggestion)}
                  className="px-4 py-2 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border border-gray-200 dark:border-slate-700 rounded-full text-sm text-gray-700 dark:text-gray-300 hover:bg-linear-to-r hover:from-cyan-50 hover:to-blue-50 dark:hover:from-cyan-900/30 dark:hover:to-blue-900/30 hover:border-cyan-300 dark:hover:border-cyan-700 transition-all"
                >
                  {suggestion}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Message List */}
        <AnimatePresence mode="popLayout">
          {messages.map((message, index) => (
            <MessageBubble
              key={message.id}
              message={message}
              isFirst={index === 0}
            />
          ))}
        </AnimatePresence>

        {/* AI Typing Indicator */}
        {isAITyping && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            className="flex items-start gap-3 max-w-3xl"
          >
            <div className="w-8 h-8 rounded-full bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border border-gray-200 dark:border-slate-700 rounded-2xl px-4 py-3">
              <div className="flex gap-1">
                <motion.div
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
                  className="w-2 h-2 bg-cyan-500 rounded-full"
                />
                <motion.div
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity, delay: 0.15, ease: "easeInOut" }}
                  className="w-2 h-2 bg-cyan-500 rounded-full"
                />
                <motion.div
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity, delay: 0.3, ease: "easeInOut" }}
                  className="w-2 h-2 bg-cyan-500 rounded-full"
                />
              </div>
            </div>
          </motion.div>
        )}

        {/* Scroll anchor */}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <ChatInput onSendMessage={handleSendMessage} disabled={isAITyping} />
    </div>
  );
}
