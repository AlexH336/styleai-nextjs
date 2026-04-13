"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Sun, Zap, Briefcase, Star, Activity, Crown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STYLE_SEEDS = [
    {
        id: 'casual',
        label: 'Casual & Everyday',
        icon: Sun,
        tags: ['relaxed', 'basics', 'comfort'],
        gradient: 'from-cyan-400 to-sky-500',
        embeddingText: 'casual everyday relaxed comfortable basics simple outfit jeans tshirt',
    },
    {
        id: 'streetwear',
        label: 'Street Style',
        icon: Zap,
        tags: ['bold', 'urban', 'trendy'],
        gradient: 'from-rose-400 to-orange-500',
        embeddingText: 'streetwear urban bold trendy edgy contemporary graphic tee hoodie sneakers',
    },
    {
        id: 'business_casual',
        label: 'Business Casual',
        icon: Briefcase,
        tags: ['smart', 'polished', 'versatile'],
        gradient: 'from-slate-500 to-indigo-600',
        embeddingText: 'business casual smart polished office chinos shirt blazer versatile professional',
    },
    {
        id: 'evening',
        label: 'Evening & Occasions',
        icon: Star,
        tags: ['elegant', 'formal', 'refined'],
        gradient: 'from-violet-500 to-purple-600',
        embeddingText: 'evening occasions elegant formal event cocktail party dress gown heels',
    },
    {
        id: 'activewear',
        label: 'Active & Sport',
        icon: Activity,
        tags: ['athletic', 'performance', 'dynamic'],
        gradient: 'from-emerald-400 to-teal-500',
        embeddingText: 'activewear athletic sport gym performance training dynamic running yoga leggings',
    },
    {
        id: 'old_money',
        label: 'Old Money',
        icon: Crown,
        tags: ['classic', 'timeless', 'refined'],
        gradient: 'from-amber-500 to-yellow-600',
        embeddingText: 'old money classic timeless quiet luxury preppy refined polo knit loafers trousers',
    },
] as const;

interface StylePickerProps {
    onComplete: (embeddingTexts: string[]) => Promise<void>;
    onSkip: () => void;
}

export default function StylePicker({ onComplete, onSkip }: StylePickerProps) {
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [isSaving, setIsSaving] = useState(false);

    const toggle = (id: string) => {
        setSelected(prev => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                if (next.size >= 2) return prev;
                next.add(id);
            }
            return next;
        });
    };

    const handleComplete = async () => {
        if (selected.size === 0 || isSaving) return;
        setIsSaving(true);
        const texts = STYLE_SEEDS
            .filter(s => selected.has(s.id))
            .map(s => s.embeddingText);
        await onComplete(texts);
        setIsSaving(false);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            className="space-y-5"
        >
            <div className="text-center space-y-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    What's your style?
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Pick up to 2 that resonate with you — we'll use these to personalise your results.
                </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {STYLE_SEEDS.map((style, index) => {
                    const Icon = style.icon;
                    const isSelected = selected.has(style.id);
                    const isDisabled = !isSelected && selected.size >= 2;

                    return (
                        <motion.button
                            key={style.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05, duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                            whileHover={isDisabled ? undefined : { scale: 1.02, y: -2 }}
                            whileTap={isDisabled ? undefined : { scale: 0.98 }}
                            onClick={() => !isDisabled && toggle(style.id)}
                            className={cn(
                                "relative bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border-2 rounded-2xl text-left focus:outline-none transition-shadow duration-200 overflow-hidden",
                                isSelected
                                    ? "border-cyan-400 dark:border-cyan-500 shadow-xl shadow-cyan-500/20"
                                    : "border-gray-200/50 dark:border-slate-700/50",
                                isDisabled && "opacity-40 cursor-not-allowed"
                            )}
                        >
                            {/* Gradient icon strip */}
                            <div className={cn("bg-linear-to-br p-4 flex items-center gap-3", style.gradient)}>
                                <motion.div
                                    animate={{ scale: isSelected ? 1.1 : 1 }}
                                    transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                                    className="p-2 rounded-xl bg-white/20"
                                >
                                    <Icon className="w-4 h-4 text-white" />
                                </motion.div>
                                <span className="text-sm font-semibold text-white leading-tight">
                                    {style.label}
                                </span>
                            </div>

                            {/* Tags */}
                            <div className="px-3 py-2.5 flex flex-wrap gap-1">
                                {style.tags.map(tag => (
                                    <span
                                        key={tag}
                                        className="text-[10px] text-gray-500 dark:text-slate-400 bg-gray-100 dark:bg-slate-700/60 px-1.5 py-0.5 rounded-full"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>

                            {/* Selected checkmark */}
                            <motion.div
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: isSelected ? 1 : 0, opacity: isSelected ? 1 : 0 }}
                                transition={{ duration: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
                                className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center shadow-lg"
                            >
                                <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                            </motion.div>
                        </motion.button>
                    );
                })}
            </div>

            {/* Actions */}
            <div className="flex flex-col items-center gap-2 pt-1">
                <motion.button
                    whileHover={selected.size > 0 ? { scale: 1.02 } : undefined}
                    whileTap={selected.size > 0 ? { scale: 0.98 } : undefined}
                    onClick={handleComplete}
                    disabled={selected.size === 0 || isSaving}
                    className={cn(
                        "w-full max-w-xs py-2.5 rounded-xl text-sm font-semibold transition-all duration-200",
                        selected.size > 0
                            ? "bg-linear-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 shadow-md shadow-cyan-500/20"
                            : "bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-slate-500 cursor-not-allowed"
                    )}
                >
                    {isSaving
                        ? "Saving..."
                        : selected.size > 0
                            ? `Continue with ${selected.size} style${selected.size > 1 ? 's' : ''}`
                            : "Select at least 1 style"
                    }
                </motion.button>

                <button
                    onClick={onSkip}
                    className="text-xs text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-400 transition-colors"
                >
                    Skip for now
                </button>
            </div>
        </motion.div>
    );
}
