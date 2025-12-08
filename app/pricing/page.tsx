"use client";

import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, ArrowLeft, Sparkles } from "lucide-react";
import Link from "next/link";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Start with the basics",
    features: [
      "10 AI outfit suggestions/day",
      "Basic color matching",
      "Upload up to 15 clothing items",
      "Manual outfit saving",
      "Community support",
    ],
    cta: "Join Beta Waitlist",
    popular: false,
  },
  {
    name: "Pro",
    price: "$9",
    period: "per month",
    description: "Most popular with beta testers",
    features: [
      "Unlimited AI styling",
      "Weather + calendar integration",
      "Upload up to 200 clothing items",
      "Smart filters (price, size, delivery)",
      "Priority support",
      "Weekly wardrobe planning",
      "Shopping assistant with price tracking",
    ],
    cta: "Join Beta • 50% Off",
    popular: true,
  },
  {
    name: "Premium",
    price: "$19",
    period: "per month",
    description: "For serious fashion lovers",
    features: [
      "Everything in Pro",
      "Unlimited wardrobes (home, work, travel)",
      "Advanced AI learns your exact taste",
      "Export outfit photos for planning",
      "Early access to new features",
      "Personal styling consultations (2/month)",
      "Direct designer brand connections",
      "API access (coming soon)",
    ],
    cta: "Join Beta • 50% Off",
    popular: false,
  },
];

export default function PricingPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 via-white to-cyan-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-gray-200/50 dark:border-slate-800/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium">Back to Home</span>
          </Link>
          
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-linear-to-r from-cyan-600 to-blue-600 dark:from-cyan-400 dark:to-blue-400 bg-clip-text text-transparent">
              StyleAI
            </span>
          </Link>

          <Button
            onClick={() => router.push("/sign-in")}
            variant="outline"
            className="text-sm"
          >
            Sign In
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="py-20 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <div className="inline-block px-4 py-2 mb-6 bg-cyan-100/50 dark:bg-cyan-900/30 backdrop-blur-sm rounded-full border border-cyan-200/50 dark:border-cyan-700/50">
              <span className="text-cyan-700 dark:text-cyan-300 text-sm font-medium">
                Beta Launch Special • 50% Off Pro & Premium
              </span>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-gray-900 dark:text-white mb-6">
              Early Access Pricing
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-4">
              Lock in beta pricing forever. Prices increase when we exit beta in Spring 2026
            </p>
            
            <p className="text-base text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              Join now and keep your discounted rate permanently. All plans include full access during beta testing.
            </p>
          </motion.div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-16">
            {plans.map((plan, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
              >
                <Card
                  className={`p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl border-gray-200/50 dark:border-slate-700/50 hover:shadow-2xl transition-all duration-300 relative h-full ${
                    plan.popular
                      ? "ring-2 ring-cyan-400 dark:ring-cyan-500 shadow-xl scale-105"
                      : ""
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <span className="px-4 py-1.5 bg-linear-to-r from-cyan-400 to-blue-500 text-white text-sm font-semibold rounded-full shadow-lg">
                        Most Popular
                      </span>
                    </div>
                  )}

                  <div className="mb-6">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                      {plan.name}
                    </h3>
                    <div className="flex items-baseline gap-1 mb-2">
                      <span className="text-5xl font-bold text-gray-900 dark:text-white">
                        {plan.price}
                      </span>
                      <span className="text-gray-600 dark:text-gray-400">
                        /{plan.period}
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300">
                      {plan.description}
                    </p>
                  </div>

                  <Button
                    onClick={() => router.push("/sign-up")}
                    className={`w-full mb-6 h-12 text-base font-semibold ${
                      plan.popular
                        ? "bg-linear-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 text-white border-0 shadow-lg hover:shadow-xl"
                        : "bg-white dark:bg-slate-700 hover:bg-gray-50 dark:hover:bg-slate-600 text-gray-900 dark:text-white border border-gray-300 dark:border-slate-600"
                    }`}
                  >
                    {plan.cta}
                  </Button>

                  <ul className="space-y-4">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-cyan-500 dark:text-cyan-400 shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* FAQ Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="max-w-3xl mx-auto"
          >
            <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-8">
              Frequently Asked Questions
            </h2>
            
            <div className="space-y-6">
              <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-xl p-6 border border-gray-200/50 dark:border-slate-700/50">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  What happens after the beta ends?
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  Your pricing is locked in forever! If you join during beta at $9/month for Pro, you&apos;ll keep that rate even when prices increase in Spring 2026.
                </p>
              </div>

              <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-xl p-6 border border-gray-200/50 dark:border-slate-700/50">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Can I upgrade or downgrade later?
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  Absolutely! You can change your plan at any time. Upgrades take effect immediately, and downgrades apply at the next billing cycle.
                </p>
              </div>

              <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-xl p-6 border border-gray-200/50 dark:border-slate-700/50">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Is there a free trial?
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  The Free plan gives you full access to core features forever. You can upgrade to Pro or Premium anytime to unlock advanced features.
                </p>
              </div>

              <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-xl p-6 border border-gray-200/50 dark:border-slate-700/50">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  What payment methods do you accept?
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  We accept all major credit cards, debit cards, and digital payment methods through our secure payment provider.
                </p>
              </div>
            </div>
          </motion.div>

          {/* CTA Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="text-center mt-16"
          >
            <div className="bg-linear-to-r from-cyan-400/10 to-blue-500/10 dark:from-cyan-400/20 dark:to-blue-500/20 rounded-2xl p-12 border border-cyan-200/50 dark:border-cyan-700/50">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                Ready to transform your style?
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
                Join thousands of beta testers already using StyleAI to discover their perfect style.
              </p>
              <Button
                onClick={() => router.push("/sign-up")}
                className="bg-linear-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 text-white h-12 px-8 text-lg font-semibold shadow-lg hover:shadow-xl"
              >
                Get Started Now
              </Button>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200/50 dark:border-slate-800/50 py-8">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              © 2025 StyleAI. All rights reserved.
            </p>
            <div className="flex gap-6">
              <Link href="/privacy" className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                Privacy
              </Link>
              <Link href="/terms" className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                Terms
              </Link>
              <Link href="/contact" className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
