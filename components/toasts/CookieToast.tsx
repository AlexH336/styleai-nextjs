"use client"

import { Button } from "@/components/ui/button"
import { Cookie } from "lucide-react"
import { motion } from "motion/react"

export interface CookieToastProps {
  id: string | number
  onAccept: () => void | Promise<void>
  onDecline: () => void | Promise<void>
}

export function CookieToast({ onAccept, onDecline }: CookieToastProps) {
  return (
    <motion.div 
    initial={{ opacity: 0, y: 50 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 50 }}
    transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
    className="flex w-full max-w-md bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl border border-gray-200/50 dark:border-slate-700/50 rounded-2xl shadow-xl p-6 gap-4">
      {/* Icon */}
      <div className="shrink-0">
        <div className="w-10 h-10 rounded-lg bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
          <Cookie className="w-5 h-5 text-white" />
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
          We use cookies
        </h3>
        <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
          We use cookies to improve your experience, analyze usage, and personalize your fashion recommendations.
        </p>
      </div>
      
      {/* Buttons */}
      <div className="flex flex-col gap-2 shrink-0">
        <Button
          onClick={onAccept}
          size="sm"
          className="bg-linear-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white border-0 h-8 px-4 text-xs"
        >
          Accept
        </Button>
        <Button
          onClick={onDecline}
          size="sm"
          variant="outline"
          className="border-gray-300 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-700 h-8 px-4 text-xs"
        >
          Decline
        </Button>
      </div>
    </motion.div>
  )
}