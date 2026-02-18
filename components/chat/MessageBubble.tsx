"use client";

import { motion } from "motion/react";
import { type Message } from "@/app/chat/actions";
import { Sparkles, User, Copy } from "lucide-react";
import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import ProductCard from "./ProductCard";

interface MessageBubbleProps {
  message: Message;
  isFirst?: boolean;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isAI = message.role === "assistant";
  const [isCopied, setIsCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ 
        duration: 0.25,
        ease: [0.25, 0.1, 0.25, 1], // Smooth, quick motion
      }}
      className={`flex items-start gap-3 max-w-3xl ${isAI ? '' : 'ml-auto flex-row-reverse'}`}
    >
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
          isAI
            ? 'bg-linear-to-br from-cyan-400 to-blue-500'
            : 'bg-linear-to-br from-purple-400 to-pink-500'
        }`}
      >
        {isAI ? (
          <Sparkles className="w-4 h-4 text-white" />
        ) : (
          <User className="w-4 h-4 text-white" />
        )}
      </div>

      {/* Message Content */}
      <div className={`flex-1 ${isAI ? '' : 'flex flex-col items-end'}`}>
        <div
          className={`group relative rounded-2xl px-4 py-3 backdrop-blur-sm border ${
            isAI
              ? 'bg-white/70 dark:bg-slate-800/70 border-gray-200 dark:border-slate-700'
              : 'bg-linear-to-r from-cyan-500 to-blue-500 text-white border-transparent'
          }`}
        >
          <div className={`text-sm leading-relaxed whitespace-pre-wrap ${
            isAI ? 'text-gray-800 dark:text-gray-200' : 'text-white'
          }`}>
            <ReactMarkdown>
              {message.content}
            </ReactMarkdown>
          </div>

          {/* Product Cards (for AI messages with products) */}
          {isAI && message.products && message.products.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-slate-700">
              <div className="flex gap-3 overflow-x-auto pb-2 -mx-2 px-2 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-slate-600 scrollbar-track-transparent">
                {message.products.map((product) => (
                  <ProductCard key={product.product_id} product={product} />
                ))}
              </div>
            </div>
          )}

          {/* Timestamp */}
          <span className={`text-xs mt-1.5 block ${
            isAI ? 'text-gray-500 dark:text-gray-400' : 'text-white/70'
          }`}>
            {mounted ? formatTime(message.created_at) : '00:00 AM'}
          </span>

          {/* Action Buttons (for AI messages) */}
          {isAI && (
            <div className="flex items-center gap-1 mt-2 pt-2 border-t border-gray-200 dark:border-slate-700">
              <button
                onClick={handleCopy}
                className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                aria-label="Copy message"
              >
                <Copy className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>
          )}
        </div>

        {/* Copy feedback */}
        {isCopied && (
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-xs text-green-500 mt-1"
          >
            Copied!
          </motion.span>
        )}
      </div>
    </motion.div>
  );
}
