"use client";

import { motion } from "framer-motion";
import { GlassCard } from "./GlassCard";
import { StepHeader } from "./StepHeader";
import { StepNavigation } from "./StepNavigation";
import { SelectionCheckmark } from "./SelectionCheckmark";
import { containerVariants, itemVariants } from "./animations";
import { COLOR_PALETTES } from "./constants";

interface ColorPaletteStepProps {
  selectedPalettes: string[];
  onTogglePalette: (palette: string) => void;
  onBack: () => void;
  onNext: () => void;
  onSkip?: () => void;
}

export function ColorPaletteStep({ selectedPalettes, onTogglePalette, onBack, onNext, onSkip }: ColorPaletteStepProps) {
  return (
    <motion.div 
      key="step-4"
      className="max-w-4xl mx-auto space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <StepHeader 
        title="Choose your palettes"
        subtitle="Select colors that make you feel great"
      />

      <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" variants={containerVariants}>
        {COLOR_PALETTES.map((palette, idx) => {
          const isSelected = selectedPalettes.includes(palette.name);
          return (
            <GlassCard
              key={palette.name}
              selected={isSelected}
              onClick={() => onTogglePalette(palette.name)}
              className="p-5"
              variants={itemVariants}
              custom={idx}
              whileHover={{ scale: 1.015, y: -2 }}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <motion.div 
                className="flex gap-2 mb-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: idx * 0.05 }}
              >
                {palette.colors.map((color, i) => (
                  <motion.div
                    key={i}
                    className="flex-1 h-16 rounded-lg border-2 border-white dark:border-slate-700 shadow-sm"
                    style={{ backgroundColor: color }}
                    whileHover={{ scale: 1.05, y: -2 }}
                    transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                  />
                ))}
              </motion.div>
              
              <div className="text-left">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                  {palette.name}
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {palette.keywords}
                </p>
              </div>

              <SelectionCheckmark isSelected={isSelected} size="lg" />
            </GlassCard>
          );
        })}
      </motion.div>

      <StepNavigation 
        onBack={onBack}
        onNext={onNext}
        nextDisabled={selectedPalettes.length === 0}
        onSkip={onSkip}
      />
    </motion.div>
  );
}
