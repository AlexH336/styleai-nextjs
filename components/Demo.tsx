"use client";

import { useState, forwardRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Send, Bot, User, Sparkles } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const demoResponses = [
  "I'd love to help! What's the occasion? (e.g., 'business meeting tomorrow' or 'casual weekend brunch')",
  "Perfect! For a business meeting, I'm thinking a tailored blazer with smart trousers. Do you prefer classic navy/gray, or something bolder like burgundy or forest green?",
  "Great choice! I found 3 blazers in your size that match: 1) Navy wool-blend blazer ($89, arrives tomorrow) 2) Charcoal modern-fit ($125, free returns) 3) Grey textured blazer ($79, sustainable brand). Want to see matching trousers, or should I check your wardrobe first?",
];

// Typing indicator component
const TypingIndicator = () => (
  <div className="flex gap-3 justify-start">
    <div className="w-10 h-10 rounded-full bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center shrink-0 shadow-lg shadow-cyan-500/30 ring-2 ring-cyan-400/20">
      <Sparkles className="w-5 h-5 text-white" />
    </div>
    <div className="max-w-[80%] px-5 py-3 rounded-2xl shadow-md bg-white/90 dark:bg-slate-700/90 backdrop-blur-sm border border-gray-200/50 dark:border-slate-600/50">
      <div className="flex gap-1 items-center h-5">
        <motion.div
          className="w-1.5 h-1.5 bg-gray-500 dark:bg-gray-400 rounded-full"
          animate={{ y: [0, -4, 0], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: 0, ease: "easeInOut" }}
        />
        <motion.div
          className="w-1.5 h-1.5 bg-gray-500 dark:bg-gray-400 rounded-full"
          animate={{ y: [0, -4, 0], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: 0.15, ease: "easeInOut" }}
        />
        <motion.div
          className="w-1.5 h-1.5 bg-gray-500 dark:bg-gray-400 rounded-full"
          animate={{ y: [0, -4, 0], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: 0.3, ease: "easeInOut" }}
        />
      </div>
    </div>
  </div>
);

export const Demo = forwardRef<HTMLElement>((props, ref) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I'm StyleAI, your personal fashion assistant. Try asking me: 'I have a business meeting tomorrow, what should I wear?' or 'Show me casual outfits for spring.'",
    },
  ]);
  const [input, setInput] = useState("");
  const [messageCount, setMessageCount] = useState(0);
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = () => {
    if (!input.trim() || messageCount >= 3 || isTyping) return;

    // Add user message
    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    
    // Show typing indicator
    setIsTyping(true);

    // Add AI response after delay
    setTimeout(() => {
      const aiResponse = demoResponses[messageCount];
      setMessages((prev) => [...prev, { role: "assistant", content: aiResponse }]);
      setIsTyping(false);
      setMessageCount(messageCount + 1);
    }, 1500 + Math.random() * 1000); // 1.5-2.5 second delay
  };

  return (
    <section ref={ref} id="demo" className="relative py-20 px-6 lg:px-8 bg-gradient-to-b from-white/20 via-white/30 to-white/20 dark:from-slate-900/20 dark:via-slate-900/30 dark:to-slate-900/20 transition-colors">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl tracking-tight text-gray-900 dark:text-white mb-4 transition-colors">
            See How StyleAI Works
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 transition-colors">
            This is a simplified preview. The full version will analyze your wardrobe, calendar, and weather in real-time
          </p>
        </div>

        {/* Chat Interface */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border-gray-200/50 dark:border-slate-700/50 shadow-[0_20px_70px_-15px_rgba(0,0,0,0.3)] dark:shadow-[0_20px_70px_-15px_rgba(0,0,0,0.6)] overflow-hidden transition-colors relative">
            {/* Subtle gradient overlay */}
            <div className="absolute inset-0 bg-linear-to-br from-cyan-50/30 via-transparent to-blue-50/30 dark:from-cyan-900/10 dark:via-transparent dark:to-blue-900/10 pointer-events-none"></div>
          
          {/* Messages */}
          <div className="relative p-6 space-y-4 min-h-[400px] max-h-[500px] overflow-y-auto">
            <AnimatePresence mode="popLayout">
              {messages.map((message, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{
                    duration: 0.4,
                    delay: index * 0.1,
                    ease: "easeOut",
                  }}
                  className={`flex gap-3 ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                {message.role === "assistant" && (
                  <div className="w-10 h-10 rounded-full bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center shrink-0 shadow-lg shadow-cyan-500/30 ring-2 ring-cyan-400/20">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] px-5 py-3 rounded-2xl shadow-md transition-all ${
                    message.role === "user"
                      ? "bg-linear-to-br from-cyan-400 to-blue-500 text-white shadow-cyan-500/20"
                      : "bg-white/90 dark:bg-slate-700/90 backdrop-blur-sm text-gray-800 dark:text-gray-100 border border-gray-200/50 dark:border-slate-600/50"
                  }`}
                >
                  <p className="leading-relaxed">{message.content}</p>
                </div>
                {message.role === "user" && (
                  <div className="w-10 h-10 rounded-full bg-linear-to-br from-gray-200 to-gray-300 dark:from-slate-600 dark:to-slate-700 flex items-center justify-center shrink-0 shadow-md">
                    <User className="w-5 h-5 text-gray-700 dark:text-gray-200" />
                  </div>
                )}
              </motion.div>
              ))}
              
              {/* Typing Indicator */}
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <TypingIndicator />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Input Area */}
          <div className="relative border-t border-gray-200/50 dark:border-slate-700/50 p-4 bg-linear-to-br from-gray-50/80 to-white/80 dark:from-slate-900/80 dark:to-slate-800/80 backdrop-blur-sm transition-colors">
            <div className="relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSend()}
                placeholder={
                  messageCount >= 3
                    ? "Demo limit reached - upgrade for unlimited chat"
                    : "Ask about outfit recommendations..."
                }
                disabled={messageCount >= 3}
                className="w-full pl-5 pr-14 py-4 rounded-2xl border-2 border-gray-300/50 dark:border-slate-600/50 bg-white/90 dark:bg-slate-800/90 text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400 dark:focus:border-cyan-500 disabled:bg-gray-100 dark:disabled:bg-slate-900 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || messageCount >= 3 || isTyping}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-linear-to-br from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 disabled:from-gray-300 disabled:to-gray-400 dark:disabled:from-slate-700 dark:disabled:to-slate-600 text-white flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-lg shadow-cyan-500/30 disabled:shadow-none"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </Card>
        </motion.div>

        {/* Note */}
        <div className="mt-6 text-center space-y-3">
          <p className="text-gray-600 dark:text-gray-300">
            <span className="inline-block px-3 py-1 bg-cyan-100/50 dark:bg-cyan-900/30 backdrop-blur-sm rounded-full border border-cyan-200/50 dark:border-cyan-700/50 text-cyan-700 dark:text-cyan-300 transition-colors">
              Join beta for unlimited AI styling + wardrobe analysis
            </span>
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Full version integrates with your calendar, weather, and can analyze photos of your existing wardrobe
          </p>
        </div>
      </div>
    </section>
  );
});

Demo.displayName = "Demo";

