"use client";

import { motion } from "framer-motion";
import { StepHeader } from "./StepHeader";
import { StepNavigation } from "./StepNavigation";
import { containerVariants, itemVariants } from "./animations";
import { LIFESTYLE_CATEGORIES } from "./constants";

interface LifestyleCategoryStepProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onBack: () => void;
  onNext: () => void;
  onSkip?: () => void;
}

export function LifestyleCategoryStep({ selectedCategory, onSelectCategory, onBack, onNext, onSkip }: LifestyleCategoryStepProps) {
  return (
    <motion.div
      key="step-1"
      className="max-w-2xl mx-auto space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <StepHeader
        title="What's your main style focus?"
        subtitle="We'll tailor your recommendations around this"
      />

      <motion.div className="space-y-3" variants={containerVariants}>
        {LIFESTYLE_CATEGORIES.map((option, idx) => {
          const isSelected = selectedCategory === option.value;
          const Icon = option.icon;
          return (
            <motion.button
              key={option.value}
              onClick={() => onSelectCategory(option.value)}
              className={`w-full relative bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border-2 rounded-2xl p-6 text-left ${
                isSelected
                  ? 'border-cyan-400 dark:border-cyan-500 shadow-xl shadow-cyan-500/20'
                  : 'border-gray-200/50 dark:border-slate-700/50'
              }`}
              variants={itemVariants}
              custom={idx}
              whileHover={{ scale: 1.01, x: 2 }}
              whileTap={{ scale: 0.99 }}
              transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <div className="flex items-center gap-4">
                <motion.div
                  className={`p-3 rounded-xl transition-colors ${
                    isSelected
                      ? 'bg-linear-to-br from-cyan-400 to-blue-500 text-white'
                      : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400'
                  }`}
                  animate={{ scale: isSelected ? 1.05 : 1 }}
                  transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                >
                  <Icon className="w-6 h-6" />
                </motion.div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
                    {option.label}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {option.desc}
                  </p>
                </div>
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: isSelected ? 1 : 0, opacity: isSelected ? 1 : 0 }}
                  transition={{ duration: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
                >
                  <div className="w-8 h-8 rounded-full bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center shadow-lg">
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </motion.div>
              </div>
            </motion.button>
          );
        })}
      </motion.div>

      <StepNavigation
        onBack={onBack}
        onNext={onNext}
        nextDisabled={!selectedCategory}
        onSkip={onSkip}
      />
    </motion.div>
  );
}
