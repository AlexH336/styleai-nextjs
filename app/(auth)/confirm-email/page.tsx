"use client";

import { useSearchParams } from "next/navigation";
import { Mail, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { motion } from "motion/react";

export default function ConfirmEmailPage() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "your email";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8"
      >
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-cyan-100 dark:bg-cyan-900/30 rounded-full flex items-center justify-center">
            <Mail className="w-8 h-8 text-cyan-600 dark:text-cyan-400" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-center text-gray-900 dark:text-white mb-2">
          Check your email
        </h1>

        {/* Description */}
        <p className="text-center text-gray-600 dark:text-gray-400 mb-6">
          We sent a confirmation link to
        </p>

        {/* Email display */}
        <div className="bg-gray-100 dark:bg-slate-700/50 rounded-lg p-4 mb-6">
          <p className="text-center text-gray-900 dark:text-white font-medium break-all">
            {email}
          </p>
        </div>

        {/* Instructions */}
        <div className="space-y-3 mb-6">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Click the link in the email to confirm your account and get started.
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            If you don&apos;t see the email, check your spam folder.
          </p>
        </div>

        {/* Resend button (disabled for now) */}
        <button
          disabled
          className="w-full bg-gray-300 dark:bg-slate-600 text-gray-500 dark:text-gray-400 py-3 rounded-lg font-medium cursor-not-allowed mb-4"
        >
          Resend confirmation email
        </button>

        {/* Back to sign in */}
        <Link
          href="/sign-in"
          className="flex items-center justify-center gap-2 text-sm text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to sign in
        </Link>
      </motion.div>
    </div>
  );
}
