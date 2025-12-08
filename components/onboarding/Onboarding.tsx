"use client";

import type { Gender, AgeRange, StyleGoal, PartialOnboardingData, OnboardingData } from "./constants";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ProgressIndicator } from "./ProgressIndicator";
import { WelcomeStep } from "./WelcomeStep";
import { AgeRangeStep } from "./AgeRangeStep";
import { StyleGoalsStep } from "./StyleGoalsStep";
import { StyleVibesStep } from "./StyleVibesStep";
import { ColorPaletteStep } from "./ColorPaletteStep";
import { BudgetStep } from "./BudgetStep";
import { OnboardingStep } from "./constants";
import { onboardingSkip, onboardingUpdateData } from "@/app/onboarding/actions";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";

// Type guard to check if onboarding data is complete
function isOnboardingComplete(data: PartialOnboardingData): data is OnboardingData {
  return !!(
    data.gender &&
    data.ageRange &&
    data.styleGoals.length > 0 &&
    data.styleVibes.length > 0 &&
    data.colorPalettes.length > 0 &&
    data.budgetRange
  );
}

export function Onboarding() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<OnboardingStep>(0);
  const [showSkipWarning, setShowSkipWarning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<PartialOnboardingData>({
    gender: undefined,
    ageRange: undefined,
    styleGoals: [],
    styleVibes: [],
    colorPalettes: [],
    budgetRange: "",
  });

  const totalSteps = 5;

  const handleWelcomeComplete = (gender: Gender) => {
    setFormData({ ...formData, gender });
    setCurrentStep(1);
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep((currentStep + 1) as OnboardingStep);
    }
  };

  const handleBack = (step: OnboardingStep) => {
    setCurrentStep(step);
  };

  const handleComplete = async () => {
    // Validate all required fields before submitting
    if (!isOnboardingComplete(formData)) {
      setError("Please complete all required fields");
      return;
    }

    setError(null); // Clear any previous errors
    console.log("Submitting onboarding data:", formData);
    
    const result = await onboardingUpdateData(formData);
    
    if (result?.error) {
      setError(result.error || "An error occurred");
      console.error("[ERROR] Failed to save onboarding data:", result.error);
    } else {
      console.log("[INFO] Onboarding saved successfully!");
      router.push("/chat");
    }
  };

  const handleSkip = () => {
    onboardingSkip().then((result) => {
      if (result.success) {
        console.log("[INFO] Onboarding skipped by user.");
        router.push("/chat");  // Redirect to chat
      } else {
        console.error("[ERROR] Failed to skip onboarding:", result.error);
      }
    });
  };

  const toggleArrayItem = <T,>(array: T[], item: T): T[] => {
    return array.includes(item) 
      ? array.filter(i => i !== item)
      : [...array, item];
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-cyan-50/30 to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950 transition-all duration-700 flex items-center justify-center px-4 py-8 overflow-hidden relative">
      {/* Animated Background */}
      <motion.div 
        className="absolute inset-0 overflow-hidden pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <motion.div 
          className="absolute top-1/4 -left-20 w-96 h-96 bg-cyan-400/6 dark:bg-cyan-400/3 rounded-full blur-3xl"
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.15, 0.25, 0.15]
          }}
          transition={{ 
            duration: 20,
            repeat: Infinity,
            ease: [0.4, 0, 0.6, 1]
          }}
        />
        <motion.div 
          className="absolute bottom-1/4 -right-20 w-[500px] h-[500px] bg-blue-500/6 dark:bg-blue-500/3 rounded-full blur-3xl"
          animate={{ 
            scale: [1, 1.06, 1],
            opacity: [0.2, 0.3, 0.2]
          }}
          transition={{ 
            duration: 25,
            repeat: Infinity,
            ease: [0.4, 0, 0.6, 1],
            delay: 3
          }}
        />
      </motion.div>

      <div className="w-full max-w-4xl relative z-10">
        {/* Progress Indicator */}
        <ProgressIndicator currentStep={currentStep} totalSteps={totalSteps} />

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div 
              className="mb-6 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl p-4 flex items-center gap-3"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
              <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content Container */}
        <AnimatePresence mode="wait">
          {currentStep === 0 && (
            <WelcomeStep onSelectGender={handleWelcomeComplete} />
          )}

          {currentStep === 1 && (
            <AgeRangeStep 
              selectedAge={formData.ageRange ?? ""}
              onSelectAge={(age) => setFormData({ ...formData, ageRange: age as AgeRange })}
              onBack={() => handleBack(0)}
              onNext={handleNext}
              onSkip={() => setShowSkipWarning(true)}
            />
          )}

          {currentStep === 2 && (
            <StyleGoalsStep 
              selectedGoals={formData.styleGoals}
              onToggleGoal={(goal) => setFormData({ 
                ...formData, 
                styleGoals: toggleArrayItem<StyleGoal>(formData.styleGoals, goal as StyleGoal)
              })}
              onBack={() => handleBack(1)}
              onNext={handleNext}
              onSkip={() => setShowSkipWarning(true)}
            />
          )}

          {currentStep === 3 && (
            <StyleVibesStep 
              selectedVibes={formData.styleVibes}
              onToggleVibe={(vibe) => setFormData({
                ...formData,
                styleVibes: toggleArrayItem(formData.styleVibes, vibe)
              })}
              onBack={() => handleBack(2)}
              onNext={handleNext}
              onSkip={() => setShowSkipWarning(true)}
            />
          )}

          {currentStep === 4 && (
            <ColorPaletteStep 
              selectedPalettes={formData.colorPalettes}
              onTogglePalette={(palette) => setFormData({ 
                ...formData, 
                colorPalettes: toggleArrayItem(formData.colorPalettes, palette)
              })}
              onBack={() => handleBack(3)}
              onNext={handleNext}
              onSkip={() => setShowSkipWarning(true)}
            />
          )}

          {currentStep === 5 && (
            <BudgetStep 
              selectedBudget={formData.budgetRange}
              onSelectBudget={(budget) => setFormData({ ...formData, budgetRange: budget })}
              onBack={() => handleBack(4)}
              onComplete={handleComplete}
              onSkip={() => setShowSkipWarning(true)}
            />
          )}
        </AnimatePresence>

        {/* Help Text */}
        <AnimatePresence>
          {currentStep > 0 && (
            <motion.p 
              className="text-center text-xs text-gray-500 dark:text-gray-500 mt-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.3, duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            >
              Your preferences can be updated anytime in settings
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Skip Warning Modal */}
      <AnimatePresence>
        {showSkipWarning && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSkipWarning(false)}
            />
            <motion.div
              className="fixed inset-0 flex items-center justify-center z-50 p-4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl border-2 border-gray-200/50 dark:border-slate-700/50 rounded-2xl p-8 max-w-md w-full shadow-2xl">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                  Skip onboarding?
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6">
                  Completing your profile helps us provide <strong>personalized outfit recommendations</strong> that match your style, budget, and preferences. You can always finish this later in settings.
                </p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowSkipWarning(false)}
                    className="flex-1 px-4 py-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-xl font-medium transition-colors"
                  >
                    Continue setup
                  </button>
                  <button
                    type="button"
                    onClick={handleSkip}
                    className="flex-1 px-4 py-3 bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors"
                  >
                    Skip anyway
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
