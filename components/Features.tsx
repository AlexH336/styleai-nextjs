"use client";

import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Palette, Upload, SlidersHorizontal, Brain } from "lucide-react";

const features = [
  {
    icon: Palette,
    title: "Color-coordinated outfits for any occasion",
    description: "Never worry about clashing colors again. Our AI uses professional color theory to create combinations that work—whether you're heading to a meeting or a date.",
  },
  {
    icon: Upload,
    title: "See 100+ outfit combinations from 20 items",
    description: "Upload your existing wardrobe and discover outfit combinations you never knew existed. Beta users find an average of 47 new outfits from clothes they already own.",
  },
  {
    icon: SlidersHorizontal,
    title: "Shop faster with AI-powered filters",
    description: "Tell the AI your budget, size, and timeline once. It remembers and only shows you items that fit your criteria—no more endless scrolling through irrelevant products.",
  },
  {
    icon: Brain,
    title: "Gets smarter with every outfit you rate",
    description: "Rate outfits with a simple thumb up/down. After just 10 ratings, StyleAI learns your taste better than most personal stylists—at a fraction of the cost.",
  },
];

export function Features() {
  return (
    <section id="features" className="py-20 px-6 lg:px-8 bg-gradient-to-b from-white/20 via-transparent to-white/20 dark:from-slate-900/20 dark:via-transparent dark:to-slate-800/20 transition-colors">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl tracking-tight text-gray-900 dark:text-white mb-4 transition-colors">
            Your Personal Stylist, Powered by AI
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto transition-colors">
            Built for people who love fashion but hate the time it takes to plan outfits and shop
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="p-6 bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl border-gray-200/50 dark:border-slate-700/50 hover:shadow-lg hover:border-cyan-200 dark:hover:border-cyan-700 transition-all duration-300 group h-full">
                <div className="w-12 h-12 rounded-xl bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="mb-3 text-gray-900 dark:text-white transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 transition-colors">
                  {feature.description}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

