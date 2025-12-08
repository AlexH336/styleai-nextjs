"use client";
import { useRouter } from "next/navigation";
import { ArrowLeft, Shield, Lock, Eye, Database, UserCheck, Mail } from "lucide-react";
import { Card } from "./ui/card";

export function PrivacyPolicy() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-100 via-cyan-50 to-blue-100 dark:from-slate-900 dark:via-slate-800 dark:to-blue-950 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-6 py-20">
        {/* Back Button */}
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to home</span>
        </button>

        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-100/50 dark:bg-cyan-900/30 backdrop-blur-sm rounded-full border border-cyan-200/50 dark:border-cyan-700/50 transition-colors mb-6">
            <Shield className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span className="text-cyan-700 dark:text-cyan-300">Your Privacy Matters</span>
          </div>
          <h1 className="text-4xl lg:text-5xl tracking-tight text-gray-900 dark:text-white transition-colors mb-4">
            Privacy Policy
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Last updated: October 15, 2025
          </p>
        </div>

        {/* Content */}
        <div className="space-y-6">
          {/* Introduction */}
          <Card className="p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 transition-colors">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-cyan-100 dark:bg-cyan-900/30">
                <Eye className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl text-gray-900 dark:text-white mb-3">Introduction</h2>
                <p className="text-gray-600 dark:text-gray-300 mb-3">
                  StyleAI ("we", "our", or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our AI stylist application (beta).
                </p>
                <p className="text-gray-600 dark:text-gray-300">
                  As a beta product, we're continuously improving our services. This policy may be updated as we add new features based on user feedback.
                </p>
              </div>
            </div>
          </Card>

          {/* Information We Collect */}
          <Card className="p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 transition-colors">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-cyan-100 dark:bg-cyan-900/30">
                <Database className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl text-gray-900 dark:text-white mb-4">Information We Collect</h2>
                
                <h3 className="text-gray-900 dark:text-white mb-2">Personal Information</h3>
                <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2 mb-4">
                  <li>Name and email address (for account creation)</li>
                  <li>Profile information (style preferences, sizes)</li>
                  <li>Photos of your wardrobe (stored securely, used only for AI analysis)</li>
                </ul>

                <h3 className="text-gray-900 dark:text-white mb-2">Automatically Collected Information</h3>
                <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2 mb-4">
                  <li>Device information and browser type</li>
                  <li>Usage data (features used, time spent)</li>
                  <li>Weather data (via your location, for outfit recommendations)</li>
                </ul>

                <h3 className="text-gray-900 dark:text-white mb-2">Optional Information</h3>
                <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2">
                  <li>Calendar integration (to suggest occasion-appropriate outfits)</li>
                  <li>Shopping preferences and budget</li>
                  <li>Feedback and beta testing responses</li>
                </ul>
              </div>
            </div>
          </Card>

          {/* How We Use Your Information */}
          <Card className="p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 transition-colors">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-cyan-100 dark:bg-cyan-900/30">
                <UserCheck className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl text-gray-900 dark:text-white mb-4">How We Use Your Information</h2>
                <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2">
                  <li>To provide personalized outfit recommendations</li>
                  <li>To improve our AI algorithms and user experience</li>
                  <li>To send you service updates and beta feature announcements</li>
                  <li>To respond to your inquiries and support requests</li>
                  <li>To analyze usage patterns and improve the app</li>
                  <li>To comply with legal obligations</li>
                </ul>
                <p className="text-gray-600 dark:text-gray-300 mt-4">
                  <strong className="text-gray-900 dark:text-white">We will never:</strong> Sell your personal information to third parties or use your wardrobe photos for any purpose other than providing our service.
                </p>
              </div>
            </div>
          </Card>

          {/* Data Security */}
          <Card className="p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 transition-colors">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-cyan-100 dark:bg-cyan-900/30">
                <Lock className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl text-gray-900 dark:text-white mb-3">Data Security</h2>
                <p className="text-gray-600 dark:text-gray-300 mb-3">
                  We implement industry-standard security measures to protect your information:
                </p>
                <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2">
                  <li>End-to-end encryption for wardrobe photos</li>
                  <li>Secure cloud storage with regular backups</li>
                  <li>Limited employee access to personal data</li>
                  <li>Regular security audits and updates</li>
                </ul>
                <p className="text-gray-600 dark:text-gray-300 mt-4">
                  However, no method of transmission over the internet is 100% secure. While we strive to protect your data, we cannot guarantee absolute security.
                </p>
              </div>
            </div>
          </Card>

          {/* Your Rights */}
          <Card className="p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 transition-colors">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-cyan-100 dark:bg-cyan-900/30">
                <UserCheck className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl text-gray-900 dark:text-white mb-4">Your Rights</h2>
                <p className="text-gray-600 dark:text-gray-300 mb-3">
                  You have the right to:
                </p>
                <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2">
                  <li><strong className="text-gray-900 dark:text-white">Access:</strong> Request a copy of your personal data</li>
                  <li><strong className="text-gray-900 dark:text-white">Correction:</strong> Update or correct your information</li>
                  <li><strong className="text-gray-900 dark:text-white">Deletion:</strong> Request deletion of your account and data</li>
                  <li><strong className="text-gray-900 dark:text-white">Opt-out:</strong> Unsubscribe from marketing emails</li>
                  <li><strong className="text-gray-900 dark:text-white">Export:</strong> Download your data in a portable format</li>
                </ul>
                <p className="text-gray-600 dark:text-gray-300 mt-4">
                  To exercise these rights, contact us at privacy@styleai.app
                </p>
              </div>
            </div>
          </Card>

          {/* Contact */}
          <Card className="p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 transition-colors">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-cyan-100 dark:bg-cyan-900/30">
                <Mail className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl text-gray-900 dark:text-white mb-3">Contact Us</h2>
                <p className="text-gray-600 dark:text-gray-300">
                  If you have questions about this Privacy Policy, please contact us at:
                </p>
                <p className="text-cyan-600 dark:text-cyan-400 mt-2">
                  privacy@styleai.app
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
