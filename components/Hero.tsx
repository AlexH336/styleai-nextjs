"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { motion, useInView } from "motion/react";
import { Button } from "./ui/button";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { ArrowRight } from "lucide-react";

// Animated counter component
function AnimatedCounter({ end, duration = 2, suffix = "" }: { end: number; duration?: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;

    let startTime: number;
    let animationFrame: number;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / (duration * 1000), 1);
      
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(easeOutQuart * end));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration, isInView]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

export function Hero() {
  const router = useRouter();

  return (
    <section id="home" className="pt-32 pb-20 px-6 lg:px-8 bg-gradient-to-b from-transparent via-transparent to-white/20 dark:to-slate-900/20">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Text Content */}
          <div className="space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-100/50 dark:bg-cyan-900/30 backdrop-blur-sm rounded-full border border-cyan-200/50 dark:border-cyan-700/50 transition-colors"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
              </span>
              <span className="text-cyan-700 dark:text-cyan-300">Beta • 2,847+ Early Users</span>
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-5xl lg:text-6xl tracking-tight text-gray-900 dark:text-white transition-colors"
            >
              Stop wasting 3 hours per week deciding what to wear
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-xl text-gray-600 dark:text-gray-300 max-w-xl transition-colors"
            >
              StyleAI analyzes your wardrobe, weather, and calendar to suggest outfits in seconds. Beta users save an average of 12 hours per month on outfit planning and shopping.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Button 
                onClick={() => router.push("/sign-up")}
                className="bg-linear-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 text-white border-0 h-12 px-8 flex items-center justify-center gap-2"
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
                className="h-12 px-8 border-gray-300 hover:bg-gray-50 dark:border-slate-600 dark:hover:bg-slate-800"
              >
                Watch Demo
              </Button>
            </motion.div>
            
            {/* Social Proof Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex items-center gap-6 pt-4"
            >
              <div>
                <div className="text-2xl text-gray-900 dark:text-white">
                  <AnimatedCounter end={2847} />
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Beta users</div>
              </div>
              <div className="w-px h-12 bg-gray-300 dark:bg-slate-600"></div>
              <div>
                <div className="text-2xl text-gray-900 dark:text-white">
                  <AnimatedCounter end={12} suffix="hrs" />
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Avg. time saved/month</div>
              </div>
              <div className="w-px h-12 bg-gray-300 dark:bg-slate-600"></div>
              <div>
                <div className="text-2xl text-gray-900 dark:text-white">
                  <AnimatedCounter end={94} suffix="%" />
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Would recommend</div>
              </div>
            </motion.div>
          </div>

          {/* Right Column - App Mockup */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border border-gray-200/50 dark:border-slate-700/50 p-2 transition-colors">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1693486145118-d963c3a6ce6a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYXNoaW9uJTIwYXBwJTIwaW50ZXJmYWNlfGVufDF8fHx8MTc2MDUxOTQxOXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="AI Stylist App Interface"
                className="w-full h-auto rounded-xl"
              />
            </div>
            {/* Decorative Blur Elements */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-cyan-400/20 dark:bg-cyan-400/10 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-400/20 dark:bg-blue-400/10 rounded-full blur-3xl"></div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

