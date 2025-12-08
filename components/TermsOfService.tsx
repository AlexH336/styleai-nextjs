"use client";
import { useRouter } from "next/navigation";
import { ArrowLeft, FileText, AlertCircle, Shield, Ban, Scale } from "lucide-react";
import { Card } from "./ui/card";

export function TermsOfService() {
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
            <FileText className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span className="text-cyan-700 dark:text-cyan-300">Legal Agreement</span>
          </div>
          <h1 className="text-4xl lg:text-5xl tracking-tight text-gray-900 dark:text-white transition-colors mb-4">
            Terms of Service
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Last updated: October 15, 2025
          </p>
        </div>

        {/* Content */}
        <div className="space-y-6">
          {/* Beta Notice */}
          <Card className="p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-cyan-200/50 dark:border-cyan-700/50 transition-colors">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-cyan-100 dark:bg-cyan-900/30">
                <AlertCircle className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl text-gray-900 dark:text-white mb-3">Beta Product Notice</h2>
                <p className="text-gray-600 dark:text-gray-300 mb-3">
                  StyleAI is currently in beta testing. By using our service, you acknowledge that:
                </p>
                <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2">
                  <li>The service may contain bugs or errors</li>
                  <li>Features may change without notice</li>
                  <li>Service availability is not guaranteed</li>
                  <li>Your feedback helps us improve the product</li>
                </ul>
              </div>
            </div>
          </Card>

          {/* Acceptance of Terms */}
          <Card className="p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 transition-colors">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-cyan-100 dark:bg-cyan-900/30">
                <FileText className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl text-gray-900 dark:text-white mb-3">Acceptance of Terms</h2>
                <p className="text-gray-600 dark:text-gray-300">
                  By accessing or using StyleAI, you agree to be bound by these Terms of Service and our Privacy Policy. If you disagree with any part of these terms, you may not access the service.
                </p>
              </div>
            </div>
          </Card>

          {/* User Accounts */}
          <Card className="p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 transition-colors">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-cyan-100 dark:bg-cyan-900/30">
                <Shield className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl text-gray-900 dark:text-white mb-4">User Accounts</h2>
                <p className="text-gray-600 dark:text-gray-300 mb-3">
                  When you create an account with us, you must:
                </p>
                <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2">
                  <li>Provide accurate and complete information</li>
                  <li>Maintain the security of your password</li>
                  <li>Notify us immediately of any unauthorized use</li>
                  <li>Be at least 18 years old or have parental consent</li>
                  <li>Use the service only for lawful purposes</li>
                </ul>
                <p className="text-gray-600 dark:text-gray-300 mt-4">
                  You are responsible for all activities that occur under your account.
                </p>
              </div>
            </div>
          </Card>

          {/* Acceptable Use */}
          <Card className="p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 transition-colors">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-cyan-100 dark:bg-cyan-900/30">
                <Ban className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl text-gray-900 dark:text-white mb-4">Acceptable Use</h2>
                <p className="text-gray-600 dark:text-gray-300 mb-3">
                  You agree NOT to:
                </p>
                <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2">
                  <li>Upload offensive, illegal, or copyrighted content</li>
                  <li>Attempt to reverse engineer or hack the service</li>
                  <li>Use automated tools to access the service</li>
                  <li>Resell or commercialize the service without permission</li>
                  <li>Interfere with other users' experience</li>
                  <li>Upload images containing other people without consent</li>
                  <li>Use the service to violate any laws or regulations</li>
                </ul>
              </div>
            </div>
          </Card>

          {/* Intellectual Property */}
          <Card className="p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 transition-colors">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-cyan-100 dark:bg-cyan-900/30">
                <Scale className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl text-gray-900 dark:text-white mb-4">Intellectual Property</h2>
                
                <h3 className="text-gray-900 dark:text-white mb-2">Your Content</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  You retain all rights to content you upload (wardrobe photos, profile information). By using StyleAI, you grant us a limited license to use your content solely to provide and improve our service.
                </p>

                <h3 className="text-gray-900 dark:text-white mb-2">Our Content</h3>
                <p className="text-gray-600 dark:text-gray-300">
                  The StyleAI platform, including all software, algorithms, design elements, and branding, is protected by copyright and other intellectual property laws. You may not copy, modify, or distribute our content without permission.
                </p>
              </div>
            </div>
          </Card>

          {/* Service Modifications */}
          <Card className="p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 transition-colors">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-cyan-100 dark:bg-cyan-900/30">
                <AlertCircle className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl text-gray-900 dark:text-white mb-3">Service Modifications & Termination</h2>
                <p className="text-gray-600 dark:text-gray-300 mb-3">
                  We reserve the right to:
                </p>
                <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2">
                  <li>Modify or discontinue the service at any time</li>
                  <li>Change pricing for beta users with 30 days notice</li>
                  <li>Suspend or terminate accounts that violate these terms</li>
                  <li>Update these Terms of Service (we'll notify you)</li>
                </ul>
                <p className="text-gray-600 dark:text-gray-300 mt-4">
                  You may terminate your account at any time through your account settings.
                </p>
              </div>
            </div>
          </Card>

          {/* Limitation of Liability */}
          <Card className="p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 transition-colors">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-cyan-100 dark:bg-cyan-900/30">
                <Shield className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl text-gray-900 dark:text-white mb-3">Limitation of Liability</h2>
                <p className="text-gray-600 dark:text-gray-300 mb-3">
                  StyleAI is provided "as is" without warranties. We are not liable for:
                </p>
                <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2">
                  <li>Fashion choices or style recommendations</li>
                  <li>Purchases made based on our suggestions</li>
                  <li>Data loss due to technical issues</li>
                  <li>Service interruptions or downtime</li>
                  <li>Third-party integrations or services</li>
                </ul>
                <p className="text-gray-600 dark:text-gray-300 mt-4">
                  Our maximum liability is limited to the amount you paid in the last 12 months (currently $0 during beta).
                </p>
              </div>
            </div>
          </Card>

          {/* Contact */}
          <Card className="p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 transition-colors">
            <h2 className="text-xl text-gray-900 dark:text-white mb-3">Questions?</h2>
            <p className="text-gray-600 dark:text-gray-300">
              If you have questions about these Terms of Service, contact us at{" "}
              <span className="text-cyan-600 dark:text-cyan-400">legal@styleai.app</span>
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
