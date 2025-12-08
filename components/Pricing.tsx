"use client";

import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Check } from "lucide-react";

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

export function Pricing() {
  const router = useRouter();

  return (
    <section id="pricing" className="py-20 px-6 lg:px-8 bg-gradient-to-b from-white/20 via-gray-50/20 to-white/20 dark:from-slate-800/20 dark:via-slate-850/20 dark:to-slate-900/20 transition-colors">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-block px-4 py-2 mb-4 bg-cyan-100/50 dark:bg-cyan-900/30 backdrop-blur-sm rounded-full border border-cyan-200/50 dark:border-cyan-700/50 transition-colors">
            <span className="text-cyan-700 dark:text-cyan-300">Beta Launch Special • 50% Off Pro & Premium</span>
          </div>
          <h2 className="text-4xl tracking-tight text-gray-900 dark:text-white mb-4 transition-colors">
            Early Access Pricing
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto transition-colors">
            Lock in beta pricing forever. Prices increase when we exit beta in Spring 2026
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: index * 0.15 }}
            >
              <Card className={`p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl border-gray-200/50 dark:border-slate-700/50 hover:shadow-xl transition-all duration-300 relative h-full ${
                plan.popular
                  ? "ring-2 ring-cyan-400 dark:ring-cyan-500 shadow-lg scale-105"
                  : ""
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="px-4 py-1 bg-linear-to-r from-cyan-400 to-blue-500 text-white rounded-full">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-gray-900 dark:text-white mb-2 transition-colors">
                  {plan.name}
                </h3>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-5xl text-gray-900 dark:text-white transition-colors">{plan.price}</span>
                  <span className="text-gray-600 dark:text-gray-400 transition-colors">/{plan.period}</span>
                </div>
                <p className="text-gray-600 dark:text-gray-300 transition-colors">{plan.description}</p>
              </div>

              <Button
                onClick={() => router.push("/sign-up")}
                className={`w-full mb-6 h-11 ${
                  plan.popular
                    ? "bg-linear-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 text-white border-0"
                    : "bg-white dark:bg-slate-700 hover:bg-gray-50 dark:hover:bg-slate-600 text-gray-900 dark:text-white border border-gray-300 dark:border-slate-600"
                }`}
              >
                {plan.cta}
              </Button>

              <ul className="space-y-3">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-cyan-500 dark:text-cyan-400 shrink-0 mt-0.5" />
                    <span className="text-gray-700 dark:text-gray-300 transition-colors">{feature}</span>
                  </li>
                ))}
              </ul>
            </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

