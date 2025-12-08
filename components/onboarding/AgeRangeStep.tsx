"use client";

import { AGE_OPTIONS } from "./constants";
import { motion } from "framer-motion";
import { GlassCard } from "./GlassCard";
import { StepHeader } from "./StepHeader";
import { StepNavigation } from "./StepNavigation";
import { SelectionCheckmark } from "./SelectionCheckmark";
import { containerVariants, itemVariants } from "./animations";

interface AgeRangeStepProps {
  selectedAge: string;
  onSelectAge: (age: string) => void;
  onBack: () => void;
  onNext: () => void;
  onSkip?: () => void;
}

export function AgeRangeStep({ selectedAge, onSelectAge, onBack, onNext, onSkip }: AgeRangeStepProps) {
  return (
    <motion.div 
      key="step-1"
      className="max-w-3xl mx-auto space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <StepHeader 
        title="Your age range"
        subtitle="Helps us personalize recommendations"
      />

      <motion.div className="grid grid-cols-2 md:grid-cols-4 gap-3" variants={containerVariants}>
        {AGE_OPTIONS.map((option) => {
          const isSelected = selectedAge === option.value;
          const Icon = option.icon;
          return (
            <GlassCard
              key={option.value}
              selected={isSelected}
              onClick={() => onSelectAge(option.value)}
              className="p-6"
              variants={itemVariants}
              whileHover={{ scale: 1.015, y: -1 }}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <div className="space-y-2">
                <Icon className={`w-8 h-8 mx-auto transition-colors ${
                  isSelected ? 'text-cyan-500' : 'text-gray-600 dark:text-gray-400'
                }`} />
                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                  {option.label}
                </div>
              </div>
              <SelectionCheckmark isSelected={isSelected} />
            </GlassCard>
          );
        })}
      </motion.div>

      <StepNavigation 
        onBack={onBack}
        onNext={onNext}
        onSkip={onSkip}
        nextDisabled={!selectedAge}
      />
    </motion.div>
  );
}
