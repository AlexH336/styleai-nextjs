"use client";

import { useState, useRef, KeyboardEvent } from "react";
import { motion } from "motion/react";
import { Send, Paperclip, X } from "lucide-react";
import ToolSelector from "./ToolSelector";
import type { ChatMode } from "@/app/chat/actions";

interface ChatInputProps {
  onSendMessage: (content: string, mode?: ChatMode, imageDataUrl?: string) => void;
  disabled?: boolean;
}

export default function ChatInput({ onSendMessage, disabled = false }: ChatInputProps) {
  const [input, setInput] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [selectedTool, setSelectedTool] = useState<ChatMode | null>(null);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const canSend = (!!input.trim() || !!imageDataUrl) && !disabled;

  const handleSend = () => {
    if (canSend) {
      onSendMessage(input.trim(), selectedTool || undefined, imageDataUrl ?? undefined);
      setInput("");
      setImageDataUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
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

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setImageDataUrl(reader.result as string);
    reader.readAsDataURL(file);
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
          {/* Image preview */}
          {imageDataUrl && (
            <div className="px-3 pt-3">
              <div className="relative inline-block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageDataUrl}
                  alt="Upload preview"
                  className="h-20 w-20 rounded-lg object-cover border border-gray-200 dark:border-slate-600"
                />
                <button
                  onClick={() => {
                    setImageDataUrl(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="absolute -top-1.5 -right-1.5 p-0.5 rounded-full bg-gray-900 dark:bg-white"
                  aria-label="Remove image"
                >
                  <X className="w-3 h-3 text-white dark:text-gray-900" />
                </button>
              </div>
            </div>
          )}

          <div className="flex items-end gap-2 p-3">
            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Attach image button */}
            <motion.button
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled}
              whileHover={{ scale: disabled ? 1 : 1.05 }}
              whileTap={{ scale: disabled ? 1 : 0.95 }}
              className="p-2 rounded-xl text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-all shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Attach image"
            >
              <Paperclip className="w-5 h-5" />
            </motion.button>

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
              disabled={!canSend}
              whileHover={{ scale: canSend ? 1.05 : 1 }}
              whileTap={{ scale: canSend ? 0.95 : 1 }}
              className={`p-2.5 rounded-xl transition-all shrink-0 ${
                canSend
                  ? 'bg-linear-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 shadow-lg shadow-cyan-500/30'
                  : 'bg-gray-200 dark:bg-slate-700 cursor-not-allowed'
              }`}
              aria-label="Send message"
            >
              <Send
                className={`w-5 h-5 ${
                  canSend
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
