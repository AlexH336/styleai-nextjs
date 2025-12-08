"use client";

import { motion } from "framer-motion";
import { Button } from "../ui/button";
import { ArrowRight, Sparkles, SkipForward } from "lucide-react";
import { itemVariants } from "./animations";

interface StepNavigationProps {
  onBack?: () => void;
  onNext?: () => void;
  onSkip?: () => void;
  nextDisabled?: boolean;
  nextLabel?: string;
  isLastStep?: boolean;
}

export function StepNavigation({ 
  onBack, 
  onNext,
  onSkip,
  nextDisabled = false,
  nextLabel = "Continue",
  isLastStep = false
}: StepNavigationProps) {
  return (
    <motion.div variants={itemVariants} className="space-y-3">
      {/* Main navigation buttons */}
      <div className="flex justify-between items-center pt-8">
        {onBack && (
          <Button
            onClick={onBack}
            variant="outline"
            className="border-gray-300/60 dark:border-slate-600/60 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl text-gray-700 dark:text-gray-300 px-6 py-6 rounded-2xl hover:bg-white/60 dark:hover:bg-slate-800/60 transition-all"
          >
            Back
          </Button>
        )}
        
        {onNext && (
          <Button
            onClick={onNext}
            disabled={nextDisabled}
            className={`${isLastStep ? 'group' : ''} bg-linear-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 text-white px-8 py-6 text-lg rounded-2xl shadow-lg shadow-cyan-500/25 dark:shadow-cyan-500/10 disabled:opacity-50 ${nextDisabled ? 'disabled:cursor-not-allowed' : ''} backdrop-blur-xl bg-opacity-90 flex items-center gap-2 transition-all duration-200 ${!onBack && !onSkip ? 'ml-auto' : ''}`}
          >
            {nextLabel}
            {isLastStep ? (
              <Sparkles className="w-5 h-5 group-hover:rotate-12 group-hover:scale-110 transition-transform duration-200" />
            ) : (
              <ArrowRight className="w-5 h-5" />
            )}
          </Button>
        )}
      </div>

      {/* Skip button centered below */}
      {onSkip && (
        <motion.div 
          className="flex justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <button
            type="button"
            onClick={onSkip}
            className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors flex items-center gap-1.5 group px-4 py-2"
          >
            <span>Skip for now</span>
            <SkipForward className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-300" />
          </button>
        </motion.div>
      )}
    </motion.div>
  );
}
