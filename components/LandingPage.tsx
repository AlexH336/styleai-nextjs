
"use client";

import { useRef, useMemo } from "react";
import { motion } from "motion/react";
import { Navbar } from "./Navbar";
import { Hero } from "./Hero";
import { Demo } from "./Demo";
import { Features } from "./Features";
import { Pricing } from "./Pricing";
import { Testimonials } from "./Testimonials";
import { FinalCTA } from "./FinalCTA";
import { Footer } from "./Footer";

// Floating particle component with stable random values
const Particle = ({ delay, index }: { delay: number; index: number }) => {
  // Use index as seed for consistent server/client rendering
  const randomX = useMemo(() => (index * 7.3829) % 100, [index]);
  const randomDuration = useMemo(() => 15 + ((index * 3.1415) % 10), [index]);
  const randomXOffset = useMemo(() => ((index * 11.2) % 100) - 50, [index]);
  
  return (
    <motion.div
      className="absolute w-1 h-1 bg-cyan-400/30 dark:bg-cyan-400/20 rounded-full blur-sm"
      style={{
        left: `${randomX}%`,
        bottom: '-10px',
      }}
      animate={{
        y: [-20, -1200],
        x: [0, randomXOffset],
        opacity: [0, 0.8, 0],
        scale: [0, 1.5, 0],
      }}
      transition={{
        duration: randomDuration,
        repeat: Infinity,
        delay: delay,
        ease: "linear",
      }}
    />
  );
};

export function LandingPage() {
  const demoRef = useRef<HTMLElement | null>(null);

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-100 via-cyan-50 to-blue-100 dark:from-slate-900 dark:via-slate-800 dark:to-blue-950 transition-colors duration-300 relative overflow-hidden">
      {/* Animated Background Gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-0 left-0 w-96 h-96 bg-linear-to-br from-cyan-300/20 to-blue-400/20 dark:from-cyan-500/10 dark:to-blue-500/10 rounded-full blur-3xl"
          animate={{
            x: [0, 100, 0],
            y: [0, 50, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-linear-to-tl from-blue-300/20 to-cyan-400/20 dark:from-blue-500/10 dark:to-cyan-500/10 rounded-full blur-3xl"
          animate={{
            x: [0, -80, 0],
            y: [0, -60, 0],
            scale: [1, 1.3, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-linear-to-r from-purple-300/10 to-pink-300/10 dark:from-purple-500/5 dark:to-pink-500/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.4, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      </div>

      {/* Floating Particles */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <Particle key={i} delay={i * 1.5} index={i} />
        ))}
      </div>

      {/* Content */}
      <div className="relative">
        <Navbar demoSectionRef={demoRef} />
        <Hero />
        <Demo ref={demoRef} />
        <Features />
        <Pricing />
        <Testimonials />
        <FinalCTA />
        <Footer />
      </div>
    </div>
  );
}

