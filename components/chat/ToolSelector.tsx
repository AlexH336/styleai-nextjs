"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Wrench, ShoppingBag, Sparkles, X } from "lucide-react";
import type { ChatMode } from "@/app/chat/actions";

interface Tool {
  id: ChatMode;
  name: string;
  icon: typeof ShoppingBag;
  description: string;
}

const TOOLS: Tool[] = [
  {
    id: "product_search",
    name: "Product Search",
    icon: ShoppingBag,
    description: "Search for specific clothing items",
  },
  {
    id: "outfit_generation",
    name: "Outfit Creation",
    icon: Sparkles,
    description: "Generate complete outfit combinations",
  },
];

interface ToolSelectorProps {
  selectedTool: ChatMode | null;
  onSelectTool: (tool: ChatMode | null) => void;
}

export default function ToolSelector({ selectedTool, onSelectTool }: ToolSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleToolSelect = (toolId: ChatMode) => {
    onSelectTool(toolId);
    setIsOpen(false);
  };

  const selectedToolData = TOOLS.find((t) => t.id === selectedTool);

  return (
    <div className="flex items-center gap-2">
      <div className="relative" ref={dropdownRef}>
        {/* Tools Button */}
        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
            selectedTool
              ? "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20"
              : "bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600"
          }`}
        >
          <Wrench className="w-4 h-4" />
          <span>Tools</span>
        </motion.button>

        {/* Dropdown Menu (opens upward) */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute bottom-full left-0 mb-2 w-64 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-slate-700 overflow-hidden z-50"
            >
            <div className="p-2 space-y-1">
              {TOOLS.map((tool) => {
                const Icon = tool.icon;
                const isSelected = selectedTool === tool.id;

                return (
                  <motion.button
                    key={tool.id}
                    onClick={() => handleToolSelect(tool.id)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`w-full flex items-start gap-3 p-3 rounded-lg text-left transition-all ${
                      isSelected
                        ? "bg-cyan-500/10 border border-cyan-500/20"
                        : "hover:bg-gray-100 dark:hover:bg-slate-700"
                    }`}
                  >
                    <div
                      className={`p-2 rounded-lg ${
                        isSelected
                          ? "bg-cyan-500 text-white"
                          : "bg-gray-200 dark:bg-slate-600 text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div
                        className={`text-sm font-medium ${
                          isSelected
                            ? "text-cyan-600 dark:text-cyan-400"
                            : "text-gray-900 dark:text-white"
                        }`}
                      >
                        {tool.name}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {tool.description}
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>

      {/* Selected Tool Chip (shows inline next to Tools button) */}
      <AnimatePresence>
        {selectedToolData && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, x: -10 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.95, x: -10 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-sm"
          >
            <selectedToolData.icon className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span className="text-cyan-700 dark:text-cyan-300 font-medium">
              {selectedToolData.name}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelectTool(null);
              }}
              className="ml-1 p-0.5 hover:bg-cyan-500/20 rounded-full transition-colors"
            >
              <X className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
