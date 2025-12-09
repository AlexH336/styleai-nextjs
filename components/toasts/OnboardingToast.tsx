"use client"

import { Button } from "@/components/ui/button"
import { Sparkles } from "lucide-react"
import { motion } from "motion/react"

export interface OnboardingToastProps {
    id: string | number
    onCompleteNow: () => void
    onMaybeLater: () => void
}

export function OnboardingToast({ onCompleteNow, onMaybeLater }: OnboardingToastProps) {
  return (
    <motion.div 
    initial={{ opacity: 0, y: 50 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 50 }}
    transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
    className="flex w-full max-w-sm bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl border border-gray-200/50 dark:border-slate-700/50 rounded-2xl shadow-xl p-4 gap-3">
      {/* Icon */}
      <div className="shrink-0">
        <div className="w-10 h-10 rounded-lg bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1.5">
          Complete your style profile
        </h3>
        <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed mb-3">
          We&apos;d love to help you discover personalized style recommendations! Complete your onboarding whenever you&apos;re ready.
        </p>
        
        {/* Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={onCompleteNow}
            size="sm"
            className="bg-linear-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white border-0 h-8 px-3 text-xs flex-1"
          >
            Complete Now
          </Button>
          <Button
            onClick={onMaybeLater}
            size="sm"
            variant="outline"
            className="border-gray-300 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-700 h-8 px-3 text-xs"
          >
            Maybe Later
          </Button>
        </div>
      </div>
    </motion.div>
  )
}