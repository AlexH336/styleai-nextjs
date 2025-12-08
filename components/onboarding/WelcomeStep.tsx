"use client";

import { motion } from "framer-motion";
import { Sparkles, ShoppingBag, Shirt, Star } from "lucide-react";
import { containerVariants, itemVariants, textVariants } from "./animations";
import type { Gender } from "./constants";
interface WelcomeStepProps {
  onSelectGender: (gender: Gender) => void;
}

const GENDER_OPTIONS = [
  { value: "women", label: "Women's", icon: ShoppingBag, gradient: "from-pink-400 to-rose-500", ringColor: "ring-pink-400/50", bgGlow: "bg-pink-500/5" },
  { value: "men", label: "Men's", icon: Shirt, gradient: "from-blue-400 to-cyan-500", ringColor: "ring-blue-400/50", bgGlow: "bg-blue-500/5" },
  { value: "all", label: "All styles", icon: Star, gradient: "from-purple-400 to-indigo-500", ringColor: "ring-purple-400/50", bgGlow: "bg-purple-500/5" },
];

export function WelcomeStep({ onSelectGender }: WelcomeStepProps) {
  return (
    <motion.div 
      key="step-0"
      className="max-w-2xl mx-auto text-center space-y-12 py-12"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <motion.div className="space-y-6" variants={itemVariants}>
        <motion.div 
          className="inline-flex items-center justify-center gap-3 mb-6"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/20 dark:shadow-cyan-500/10">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
        </motion.div>
        
        <motion.h1 
          className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white leading-tight"
          variants={textVariants}
          custom={0}
        >
          Your personal<br />
          <motion.span 
            className="bg-linear-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent"
            variants={textVariants}
            custom={1}
          >
            AI stylist
          </motion.span>
        </motion.h1>
        
        <motion.p 
          className="text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-xl mx-auto leading-relaxed"
          variants={textVariants}
          custom={2}
        >
          Let&apos;s create a style profile that&apos;s uniquely yours. <br/>This takes less than 60 seconds.
        </motion.p>
      </motion.div>

      <motion.div className="space-y-4" variants={itemVariants}>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          I&apos;m shopping for
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
          {GENDER_OPTIONS.map((option, idx) => {
            const Icon = option.icon;
            return (
              <motion.button
                key={option.value}
                onClick={() => onSelectGender(option.value as Gender)}
                className="group relative bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-gray-200/60 dark:border-slate-700/60 rounded-3xl p-8 shadow-lg shadow-black/5 dark:shadow-black/20 overflow-hidden"
                variants={itemVariants}
                whileHover={{ scale: 1.015, y: -2 }}
                whileTap={{ scale: 0.985 }}
                custom={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
              >
                {/* Gradient overlay on hover */}
                <motion.div 
                  className={`absolute inset-0 bg-linear-to-br ${option.gradient} opacity-0 group-hover:opacity-[0.12] transition-opacity duration-300`}
                />
                {/* Subtle glow */}
                <div className={`absolute inset-0 ${option.bgGlow} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                
                <div className="relative space-y-4">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                  >
                    <div className={`w-14 h-14 mx-auto rounded-2xl bg-linear-to-br ${option.gradient} p-3 shadow-md shadow-black/10 dark:shadow-black/20`}>
                      <Icon className="w-full h-full text-white" />
                    </div>
                  </motion.div>
                  <div className="text-xl font-semibold text-gray-900 dark:text-white">{option.label}</div>
                </div>
                
                {/* Border highlight on hover */}
                <div className={`absolute inset-0 rounded-3xl ring-1 ${option.ringColor} opacity-0 group-hover:opacity-100 transition-all duration-300`}></div>
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
