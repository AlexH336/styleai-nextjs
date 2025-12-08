"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Sparkles, Mail, ArrowLeft, AlertCircle } from "lucide-react";
import Link from "next/link";
import { forgotPassword } from "@/app/(auth)/actions";
import { useFormState } from "react-dom";

export function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [state, formAction] = useFormState(forgotPassword, {error: ""});

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-100 via-cyan-50 to-blue-100 dark:from-slate-900 dark:via-slate-800 dark:to-blue-950 transition-colors duration-300 flex items-center justify-center px-6 py-12">
      {/* Background Decorative Elements */}
      <div className="absolute top-20 left-20 w-72 h-72 bg-cyan-400/20 dark:bg-cyan-400/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-400/20 dark:bg-blue-400/10 rounded-full blur-3xl"></div>

      <div className="w-full max-w-md">
        {/* Back to Sign In Button */}
        <button
          onClick={() => router.push("/sign-in")}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to sign in</span>
        </button>

        {/* Forgot Password Card */}
        <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl border border-gray-200/50 dark:border-slate-700/50 rounded-2xl shadow-xl p-8 transition-colors">
          {/* Logo & Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-lg bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-semibold text-gray-900 dark:text-white transition-colors">StyleAI</span>
            </div>
            <h1 className="text-3xl text-gray-900 dark:text-white mb-2 transition-colors">
              Reset your password
            </h1>
            <p className="text-gray-600 dark:text-gray-300 transition-colors">
              Enter your email and we&apos;ll send you a link to reset your password
            </p>
          </div>

          {/* Form */}
          <form action={formAction} className="space-y-6">
            {state?.error && (
              <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg p-3 flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                <p className="text-sm text-red-800 dark:text-red-200">{state.error}</p>
              </div>
            )}
            {/* Email */}
            <div>
              <Label htmlFor="email" className="text-gray-700 dark:text-gray-200">
                Email address
              </Label>
              <div className="relative mt-2">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                <Input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-600 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-cyan-500 dark:focus:border-cyan-400 focus:ring-cyan-500 dark:focus:ring-cyan-400"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full bg-linear-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 text-white font-medium py-6 text-base shadow-lg shadow-cyan-500/25 dark:shadow-cyan-500/10"
            >
              Send reset link
            </Button>

            {/* Back to Sign In Link */}
            <div className="text-center">
            <p className="text-sm text-gray-600 dark:text-gray-300" >
                Remember your password?{" "}
              <button
                type="button"
                onClick={() => router.push("/sign-in")}
                className="text-sm text-blue-600 dark:text-blue-300 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors"
              >
                <span className="font-semibold"> Sign in</span>
              </button>
            </p>
            </div>
          </form>
        </div>

        {/* Help Text */}
        <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
          Need help? <Link href="/contact" className="text-sm text-blue-600 dark:text-blue-300 hover:underline">Contact support</Link>
        </p>
      </div>
    </div>
  );
}
