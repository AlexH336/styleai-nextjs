"use client";

import { motion, AnimatePresence } from "framer-motion";

interface ProgressIndicatorProps {
  currentStep: number;
  totalSteps: number;
}

export function ProgressIndicator({ currentStep, totalSteps }: ProgressIndicatorProps) {
  if (currentStep === 0) return null;

  return (
    <AnimatePresence>
      <motion.div 
        className="mb-8"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <div className="flex items-center justify-center gap-12 mb-3">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            {currentStep} of {totalSteps}
          </span>
          <div className="flex gap-1.5">
            {[...Array(totalSteps)].map((_, i) => (
              <motion.div
                key={i}
                className={`h-1 rounded-full ${
                  i < currentStep
                    ? 'bg-linear-to-r from-cyan-400 to-blue-500'
                    : i === currentStep
                    ? 'bg-linear-to-r from-cyan-400 to-blue-500'
                    : 'bg-gray-200 dark:bg-slate-700'
                }`}
                initial={{ width: 32 }}
                animate={{ 
                  width: i === currentStep ? 48 : 32,
                }}
                transition={{ 
                  duration: 0.3,
                  ease: [0.25, 0.1, 0.25, 1]
                }}
              />
            ))}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
