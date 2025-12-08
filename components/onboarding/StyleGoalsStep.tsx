"use client";

import { STYLE_GOALS, StyleGoal } from "./constants";
import { motion } from "framer-motion";
import { StepHeader } from "./StepHeader";
import { StepNavigation } from "./StepNavigation";
import { containerVariants, itemVariants } from "./animations";

interface StyleGoalsStepProps {
  selectedGoals: StyleGoal[];
  onToggleGoal: (goal: string) => void;
  onBack: () => void;
  onNext: () => void;
  onSkip?: () => void;
}

export function StyleGoalsStep({ selectedGoals, onToggleGoal, onBack, onNext, onSkip }: StyleGoalsStepProps) {
  return (
    <motion.div 
      key="step-2"
      className="max-w-3xl mx-auto space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <StepHeader 
        title="What brings you here?"
        subtitle="Select all that apply"
      />

      <motion.div className="grid grid-cols-1 md:grid-cols-2 gap-4" variants={containerVariants}>
        {STYLE_GOALS.map((goal) => {
          const isSelected = selectedGoals.includes(goal.value as StyleGoal);
          const Icon = goal.icon;
          return (
            <motion.button
              key={goal.value}
              onClick={() => onToggleGoal(goal.value)}
              className={`group relative bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border-2 rounded-2xl p-6 text-left ${
                isSelected
                  ? 'border-cyan-400 dark:border-cyan-500 shadow-lg shadow-cyan-500/20'
                  : 'border-gray-200/50 dark:border-slate-700/50 hover:border-gray-300 dark:hover:border-slate-600'
              }`}
              variants={itemVariants}
              whileHover={{ scale: 1.01, x: 1 }}
              whileTap={{ scale: 0.99 }}
              transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <div className="flex items-start gap-4">
                <motion.div 
                  className={`p-3 rounded-xl ${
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
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                    {goal.label}
                  </h3>
                </div>
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: isSelected ? 1 : 0, opacity: isSelected ? 1 : 0 }}
                  transition={{ duration: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
                >
                  <div className="w-6 h-6 rounded-full bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
        onSkip={onSkip}
        nextDisabled={selectedGoals.length === 0}
      />
    </motion.div>
  );
}
