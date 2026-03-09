"use client";

import { useState, useRef, KeyboardEvent } from "react";
import { motion } from "motion/react";
import { Send } from "lucide-react";
import ToolSelector from "./ToolSelector";
import type { ChatMode } from "@/app/chat/actions";

interface ChatInputProps {
  onSendMessage: (content: string, mode?: ChatMode) => void;
  disabled?: boolean;
}

export default function ChatInput({ onSendMessage, disabled = false }: ChatInputProps) {
  const [input, setInput] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [selectedTool, setSelectedTool] = useState<ChatMode | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    if (input.trim() && !disabled) {
      onSendMessage(input.trim(), selectedTool || undefined);
      setInput("");
      
      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-resize textarea
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  };

  return (
    <div className="border-t border-gray-200/50 dark:border-slate-700/50 bg-white/30 dark:bg-slate-900/30 backdrop-blur-xl p-4 md:p-6">
      <div className="max-w-3xl mx-auto">
        {/* Tool selector (shows above input) */}
        <div className="mb-3 flex items-center gap-2">
          <ToolSelector selectedTool={selectedTool} onSelectTool={setSelectedTool} />
        </div>

        <motion.div
          animate={{
            boxShadow: isFocused
              ? '0 0 0 2px rgba(6, 182, 212, 0.3)'
              : '0 0 0 0px rgba(6, 182, 212, 0)',
          }}
          className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border border-gray-200 dark:border-slate-700 rounded-2xl transition-all overflow-hidden"
        >
          <div className="flex items-end gap-2 p-3">
            {/* Text Input */}
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              disabled={disabled}
              placeholder="Ask me about fashion, outfits, or style advice..."
              rows={1}
              className="flex-1 bg-transparent text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 resize-none outline-none text-sm min-h-6 max-h-[200px] disabled:opacity-50 disabled:cursor-not-allowed"
            />

            {/* Send Button */}
            <motion.button
              onClick={handleSend}
              disabled={!input.trim() || disabled}
              whileHover={{ scale: input.trim() && !disabled ? 1.05 : 1 }}
              whileTap={{ scale: input.trim() && !disabled ? 0.95 : 1 }}
              className={`p-2.5 rounded-xl transition-all shrink-0 ${
                input.trim() && !disabled
                  ? 'bg-linear-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 shadow-lg shadow-cyan-500/30'
                  : 'bg-gray-200 dark:bg-slate-700 cursor-not-allowed'
              }`}
              aria-label="Send message"
            >
              <Send
                className={`w-5 h-5 ${
                  input.trim() && !disabled
                    ? 'text-white'
                    : 'text-gray-400 dark:text-gray-500'
                }`}
              />
            </motion.button>
          </div>

          {/* Helper Text */}
          <div className="px-4 pb-2 text-xs text-gray-500 dark:text-gray-400">
            Press <kbd className="px-1.5 py-0.5 rounded bg-gray-200 dark:bg-slate-700 font-mono">Enter</kbd> to send, {' '}
            <kbd className="px-1.5 py-0.5 rounded bg-gray-200 dark:bg-slate-700 font-mono">Shift + Enter</kbd> for new line
          </div>
        </motion.div>

        {/* Disclaimer */}
        <p className="text-center text-xs text-gray-500 dark:text-gray-400 mt-3">
          AI can make mistakes. Consider checking important information.
        </p>
      </div>
    </div>
  );
}
