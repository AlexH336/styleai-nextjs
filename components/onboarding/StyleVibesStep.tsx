"use client";

import { motion } from "framer-motion";
import { GlassCard } from "./GlassCard";
import { StepHeader } from "./StepHeader";
import { StepNavigation } from "./StepNavigation";
import { SelectionCheckmark } from "./SelectionCheckmark";
import { containerVariants, itemVariants } from "./animations";
import { STYLE_VIBES } from "./constants";

interface StyleVibesStepProps {
  selectedVibes: string[];
  onToggleVibe: (vibe: string) => void;
  onBack: () => void;
  onNext: () => void;
  onSkip?: () => void;
}

export function StyleVibesStep({ selectedVibes, onToggleVibe, onBack, onNext, onSkip }: StyleVibesStepProps) {
  return (
    <motion.div 
      key="step-3"
      className="max-w-3xl mx-auto space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <StepHeader 
        title="Pick your vibes"
        subtitle="Choose 2-3 that resonate with you"
      />

      <motion.div className="grid grid-cols-2 md:grid-cols-4 gap-3" variants={containerVariants}>
        {STYLE_VIBES.map((vibe, idx) => {
          const isSelected = selectedVibes.includes(vibe.value);
          const Icon = vibe.icon;
          return (
            <GlassCard
              key={vibe.value}
              selected={isSelected}
              onClick={() => onToggleVibe(vibe.value)}
              className="p-6"
              variants={itemVariants}
              custom={idx}
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <motion.div 
                className="space-y-2"
                animate={{ 
                  y: isSelected ? -1 : 0,
                }}
                transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
              >
                <Icon className={`w-8 h-8 mx-auto transition-colors ${
                  isSelected ? 'text-cyan-500' : 'text-gray-600 dark:text-gray-400'
                }`} />
                <div className="text-sm font-semibold text-gray-900 dark:text-white">
                  {vibe.label}
                </div>
              </motion.div>
              <SelectionCheckmark isSelected={isSelected} />
            </GlassCard>
          );
        })}
      </motion.div>

      <StepNavigation 
        onBack={onBack}
        onNext={onNext}
        nextDisabled={selectedVibes.length === 0}
        onSkip={onSkip}
      />
    </motion.div>
  );
}
