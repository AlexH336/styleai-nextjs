"use client";

import { motion, AnimatePresence } from "motion/react";
import type { UIMessage } from "ai";
import { Sparkles, User, Copy, Check } from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import ProductCard from "./ProductCard";
import ProductCardSkeleton from "./ProductCardSkeleton";
import ThinkingIndicator from "./ThinkingIndicator";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import type { Product } from "@/app/chat/actions";
import { cn } from "@/lib/utils";

interface MessageBubbleProps {
  message: UIMessage;
  isFirst?: boolean;
  isLast?: boolean;
  isLoading?: boolean;
  conversationId?: string;
  userId: string;
  hasInteractions?: boolean;
}

export default function MessageBubble({ message, isLast, isLoading, conversationId, userId, hasInteractions }: MessageBubbleProps) {
  const isAI = message.role === "assistant";
  const [isCopied, setIsCopied] = useState(false);

  const textContent = message.parts
    ?.filter((part): part is Extract<typeof part, { type: "text" }> => part.type === "text")
    .map((part) => part.text)
    .join("") ?? "";

  type ToolOutputPart = { type: string; state: "output-available"; output: { products?: Product[] } };
  const isToolOutputPart = (part: unknown): part is ToolOutputPart => {
    const p = part as Record<string, unknown>;
    return typeof p.type === "string" && p.type.startsWith("tool-") && p.state === "output-available";
  };
  const products: Product[] = ([...(message.parts ?? [])] as unknown[])
    .filter(isToolOutputPart)
    .flatMap((part) => part.output?.products ?? []);

  const showSkeletons = isLoading && isLast && products.length > 0;

  const isToolThinking = isLoading && isLast && message.parts?.some(part =>{
    const p = part as Record<string, unknown>;
    return typeof p.type === 'string' && p.type.startsWith('tool-') && (p.state === 'input-streaming' || p.state === 'input-available')
  })

  const handleCopy = () => {
    navigator.clipboard.writeText(textContent);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  /* ── USER MESSAGE ─────────────────────────────────── */
  if (!isAI) {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
        className="flex justify-end items-end gap-3 w-full"
      >
        <div className="bg-linear-to-r from-cyan-500 to-blue-500 text-white rounded-2xl rounded-br-sm px-4 py-3 text-sm leading-relaxed max-w-[75%]">
          {textContent}
        </div>
        <div className="w-8 h-8 rounded-full bg-linear-to-br from-purple-400 to-pink-500 flex items-center justify-center shrink-0 mb-0.5">
          <User className="w-4 h-4 text-white" />
        </div>
      </motion.div>
    );
  }

  /* ── AI MESSAGE — flat text block ─────────────────── */
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
      className="flex items-start gap-3 w-full"
    >
      {/* Avatar */}
      <div className="w-8 h-8 rounded-full bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center shrink-0 mt-0.5">
        <Sparkles className="w-4 h-4 text-white" />
      </div>

      {/* Content block */}
      <div className="flex-1 min-w-0">
        {/* Thinking indicator — visible during tool execution, before text arrives */}
        <AnimatePresence>
          {isToolThinking && <ThinkingIndicator />}
        </AnimatePresence>

        {/* Markdown text */}
        <div className={cn(
          "text-sm leading-7 text-gray-800 dark:text-gray-100",
          "[&_h1]:text-xl [&_h1]:font-bold [&_h1]:mb-3 [&_h1]:mt-4",
          "[&_h2]:text-lg [&_h2]:font-semibold [&_h2]:mb-2 [&_h2]:mt-4",
          "[&_h3]:text-base [&_h3]:font-semibold [&_h3]:mb-2 [&_h3]:mt-3",
          "[&_p]:mb-3 [&_p:last-child]:mb-0",
          "[&_ul]:mb-3 [&_ul]:ml-4 [&_ul]:space-y-1 [&_ul]:list-disc",
          "[&_ol]:mb-3 [&_ol]:ml-4 [&_ol]:space-y-1 [&_ol]:list-decimal",
          "[&_li]:leading-relaxed",
          "[&_strong]:font-semibold [&_strong]:text-gray-900 [&_strong]:dark:text-white",
          "[&_code]:bg-slate-100 [&_code]:dark:bg-slate-800 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-xs [&_code]:font-mono",
          "[&_blockquote]:border-l-2 [&_blockquote]:border-cyan-400 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-gray-600 [&_blockquote]:dark:text-gray-400",
          "[&_hr]:border-gray-200 [&_hr]:dark:border-slate-700 [&_hr]:my-4",
        )}>
          <ReactMarkdown>{textContent}</ReactMarkdown>
        </div>

        {/* Product Cards Row */}
        {(products.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
            className="mt-4"
          >
            <ScrollArea className="w-full pb-3">
              <div className="flex w-max gap-4 p-1">
                {showSkeletons
                  ? products.map((_, i) => (
                      <ProductCardSkeleton key={i} />
                    ))
                  : products.map((product, i) => (
                      <motion.div
                        key={product.product_id ?? `${product.title ?? 'p'}-${product.merchant ?? ''}-${i}`}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.2, delay: i * 0.04, ease: [0.25, 0.1, 0.25, 1] }}
                      >
                        <ProductCard product={product} conversationId={conversationId} userId={userId} hasInteractions={hasInteractions ?? false} rank={i + 1} />
                      </motion.div>
                    ))
                }
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </motion.div>
        )}

        {/* Copy button — hidden while streaming */}
        {!showSkeletons && (
          <div className="mt-2 flex items-center gap-1">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Copy message"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-green-500" />
                  <span className="text-green-500">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
