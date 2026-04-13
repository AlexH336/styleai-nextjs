"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Save, Upload } from "lucide-react";
import { createPortal } from "react-dom";
import { CustomSelect } from "./CustomSelect";
import { LIFESTYLE_CATEGORIES, BUDGET_OPTIONS } from "../onboarding/constants";
import { updateAvatar, updatePreferences } from "@/lib/settings-actions";
import { toast } from "sonner";
import Image from "next/image";
import { useRouter } from "next/navigation";

interface EditPreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPreferences: {
    gender: string;
    lifestyleCategory: string;
    budgetRange: string;
    avatarUrl?: string;
  };
}

export default function EditPreferencesModal({ isOpen, onClose, currentPreferences }: EditPreferencesModalProps) {
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  const [gender, setGender] = useState(currentPreferences.gender);
  const [lifestyleCategory, setLifestyleCategory] = useState(currentPreferences.lifestyleCategory);
  const [budgetRange, setBudgetRange] = useState(currentPreferences.budgetRange);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(currentPreferences.avatarUrl || null);
  const [isSaving, setIsSaving] = useState(false);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      toast.error("No file selected");
      return;
    }
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Invalid file type. Please select a JPG, PNG, or WEBP image.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error("File size exceeds 3MB");
      return;
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    toast.success("Avatar selected successfully");
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (avatarFile !== null) {
        const result = await updateAvatar(avatarFile);
        if (!result.success) {
          toast.error(result.error || "Failed to update avatar");
          return;
        }
      }
      const prefsChanged =
        gender !== currentPreferences.gender ||
        lifestyleCategory !== currentPreferences.lifestyleCategory ||
        budgetRange !== currentPreferences.budgetRange;

      if (prefsChanged) {
        const prefsResult = await updatePreferences({ gender, lifestyleCategory, budgetRange });
        if (!prefsResult.success) {
          toast.error(prefsResult.error || "Failed to update preferences");
          return;
        }
      }
      toast.success("Profile updated successfully");
      router.refresh();
      onClose();
    } catch (error) {
      console.error("Unexpected error:", error);
      toast.error("An unexpected error occurred");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setGender(currentPreferences.gender);
      setLifestyleCategory(currentPreferences.lifestyleCategory);
      setBudgetRange(currentPreferences.budgetRange);
      setAvatarFile(null);
      setAvatarPreview(currentPreferences.avatarUrl || null);
    }
  }, [isOpen, currentPreferences]);

  if (!isOpen || !mounted) return null;

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-60"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl max-h-[85vh] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl z-60 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-slate-800">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                Edit Preferences & Avatar
              </h3>
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">

              {/* Avatar Section */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Profile Picture</h4>
                <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                  <div className="flex items-center gap-4">
                    <div className="relative group">
                      <div className="w-20 h-20 rounded-full bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white text-2xl font-semibold overflow-hidden">
                        {avatarPreview ? (
                          <Image src={avatarPreview} alt="Avatar Preview" width={80} height={80} className="w-full h-full object-cover" />
                        ) : (
                          <span>U</span>
                        )}
                      </div>
                      <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Upload className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">Change your avatar</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">JPG, PNG or WEBP. Max 3MB.</p>
                      <input
                        type="file"
                        id="avatar-upload"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={handleAvatarChange}
                        disabled={isSaving}
                      />
                      <label
                        htmlFor="avatar-upload"
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-all cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        Upload Image
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Style Preferences */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Style Preferences</h4>

                <CustomSelect
                  label="Gender"
                  value={gender}
                  onChange={setGender}
                  options={[
                    { value: "men", label: "Men", description: "Men's fashion and style" },
                    { value: "women", label: "Women", description: "Women's fashion and style" },
                    { value: "all", label: "All", description: "Unisex and all styles" },
                  ]}
                  placeholder="Select your gender preference"
                  disabled={isSaving}
                />

                <CustomSelect
                  label="Lifestyle Focus"
                  value={lifestyleCategory}
                  onChange={setLifestyleCategory}
                  options={LIFESTYLE_CATEGORIES.map(opt => ({
                    value: opt.value,
                    label: opt.label,
                    description: opt.desc,
                  }))}
                  placeholder="Select your lifestyle focus"
                  disabled={isSaving}
                />

                <CustomSelect
                  label="Budget Range"
                  value={budgetRange}
                  onChange={setBudgetRange}
                  options={BUDGET_OPTIONS.map(opt => ({
                    value: opt.value,
                    label: opt.label,
                    description: opt.desc,
                  }))}
                  placeholder="Select your budget range"
                  disabled={isSaving}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-slate-800">
              <button
                onClick={onClose}
                disabled={isSaving}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="px-4 py-2 text-sm font-medium text-white bg-linear-to-r from-cyan-500 to-blue-500 rounded-lg hover:from-cyan-600 hover:to-blue-600 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save All Changes
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
