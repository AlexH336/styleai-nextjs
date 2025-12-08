"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";

interface SelectionCheckmarkProps {
  isSelected: boolean;
  size?: "sm" | "md" | "lg";
}

export function SelectionCheckmark({ isSelected, size = "md" }: SelectionCheckmarkProps) {
  const sizeClasses = {
    sm: "w-6 h-6",
    md: "w-7 h-7",
    lg: "w-8 h-8"
  };

  const iconSizeClasses = {
    sm: "w-3.5 h-3.5",
    md: "w-4 h-4",
    lg: "w-5 h-5"
  };

  return (
    <AnimatePresence>
      {isSelected && (
        <motion.div 
          className={`absolute -top-2 -right-2 ${sizeClasses[size]} rounded-full bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center shadow-lg`}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ duration: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <Check className={`${iconSizeClasses[size]} text-white`} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
