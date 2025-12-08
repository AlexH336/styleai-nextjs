"use client";

import { motion } from "framer-motion";
import { itemVariants } from "./animations";

interface StepHeaderProps {
  title: string;
  subtitle: string;
}

export function StepHeader({ title, subtitle }: StepHeaderProps) {
  return (
    <motion.div className="text-center space-y-3 mb-12" variants={itemVariants}>
      <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white">
        {title}
      </h2>
      <p className="text-lg text-gray-600 dark:text-gray-300">
        {subtitle}
      </p>
    </motion.div>
  );
}
