"use client";

import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Button } from "./ui/button";
import { ArrowRight, Clock, Users, Sparkles } from "lucide-react";

export function FinalCTA() {
  const router = useRouter();

  return (
    <section className="py-20 px-6 lg:px-8 bg-gradient-to-b from-transparent via-cyan-50/30 to-transparent dark:from-transparent dark:via-slate-800/30 dark:to-transparent transition-colors">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="relative overflow-hidden rounded-3xl bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl border border-gray-200/50 dark:border-slate-700/50 p-12 shadow-2xl transition-colors"
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-20 dark:opacity-10">
            <div className="absolute top-0 left-0 w-64 h-64 bg-cyan-400/30 dark:bg-cyan-400/20 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-400/30 dark:bg-blue-400/20 rounded-full blur-3xl"></div>
          </div>

          {/* Content */}
          <div className="relative z-10 text-center">
            <motion.div
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-100/50 dark:bg-cyan-900/30 backdrop-blur-sm rounded-full border border-cyan-200/50 dark:border-cyan-700/50 mb-6 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              <span className="text-cyan-700 dark:text-cyan-300">Limited Time Beta Offer</span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-4xl lg:text-5xl text-gray-900 dark:text-white mb-4 transition-colors"
            >
              Join 2,847+ Early Users Today
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto transition-colors"
            >
              Lock in 50% off Pro & Premium forever. Beta pricing ends when we launch in Spring 2026.
            </motion.p>

            {/* Stats Row */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="flex flex-wrap justify-center gap-8 mb-8"
            >
              <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300 transition-colors">
                <Users className="w-5 h-5 text-cyan-500 dark:text-cyan-400" />
                <span>2,847 beta users</span>
              </div>
              <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300 transition-colors">
                <Clock className="w-5 h-5 text-cyan-500 dark:text-cyan-400" />
                <span>12hrs saved/month</span>
              </div>
              <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300 transition-colors">
                <Sparkles className="w-5 h-5 text-cyan-500 dark:text-cyan-400" />
                <span>94% would recommend</span>
              </div>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Button
                onClick={() => router.push("/sign-up")}
                className="bg-linear-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 text-white border-0 h-12 px-8 flex items-center justify-center gap-2 shadow-lg"
              >
                Join Beta Waitlist
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => {
                  const demoSection = document.getElementById("demo");
                  demoSection?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
                variant="outline"
                className="h-12 px-8 border-2 border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
              >
                Try Demo First
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

