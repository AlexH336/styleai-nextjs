"use client";

import { motion, Variants, Transition, TargetAndTransition, VariantLabels } from "framer-motion";
import { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  selected?: boolean;
  onClick?: () => void;
  whileHover?: TargetAndTransition | VariantLabels;
  whileTap?: TargetAndTransition | VariantLabels;
  transition?: Transition;
  variants?: Variants;
  custom?: number;
}

export function GlassCard({ 
  children, 
  className = "", 
  selected = false,
  onClick,
  whileHover,
  whileTap,
  transition,
  variants,
  custom
}: GlassCardProps) {
  const baseClasses = "relative bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border-2 rounded-2xl";
  const selectedClasses = selected 
    ? "border-cyan-400 dark:border-cyan-500 shadow-xl shadow-cyan-500/20" 
    : "border-gray-200/50 dark:border-slate-700/50";

  return (
    <motion.button
      type="button"
      onClick={onClick}
      className={`${baseClasses} ${selectedClasses} ${className}`}
      whileHover={whileHover}
      whileTap={whileTap}
      transition={transition}
      variants={variants}
      custom={custom}
    >
      {children}
    </motion.button>
  );
}
