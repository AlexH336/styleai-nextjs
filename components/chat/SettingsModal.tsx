"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Moon, Sun, Globe, Volume2, Bell, Shield, Trash2, Download, Settings as SettingsIcon, User, Lock, Database, UserCircle, Check, Upload, Save } from "lucide-react";
import { useTheme } from "../ThemeProvider";
import { createPortal } from "react-dom";
import { CustomSelect } from "./CustomSelect";
import { MultiSelect } from "./MultiSelect";
import { COLOR_PALETTES, STYLE_GOALS, STYLE_VIBES, BUDGET_OPTIONS, AGE_OPTIONS } from "../onboarding/constants";
import { updateEmail, updateUsername } from "@/lib/settings-actions";
import { useProfile } from "@/contexts/userContext";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { set } from "zod";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type SettingsTab = "general" | "account" | "personalization" | "privacy" | "data";

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");

  // Settings state
  const [language, setLanguage] = useState("English");
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [dataCollection, setDataCollection] = useState(true);
  
  // Personalization state
  const [displayName, setDisplayName] = useState("");
  const [nameChanged, setNameChanged] = useState(false);
  const [isSavingName, setIsSavingName] = useState(false);
  const [gender, setGender] = useState("");
  const [ageRange, setAgeRange] = useState("");
  const [styleGoals, setStyleGoals] = useState<string[]>([]);
  const [styleVibes, setStyleVibes] = useState<string[]>([]);
  const [colorPalettes, setColorPalettes] = useState<string[]>([]);
  const [budgetRange, setBudgetRange] = useState("");
  const [isSavingPreferences, setIsSavingPreferences] = useState(false);
  const [isSavingEmail, setIsSavingEmail] = useState(false);
  const [displayEmail, setDisplayEmail] = useState("");
  const [emailChanged, setEmailChanged] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");

  const profile = useProfile();
  const shouldShowSaveIcon = nameChanged && displayName.trim() !== "" && displayName !== profile.full_name;
  const router = useRouter();

  const handleSaveName = async () => {
    setIsSavingName(true);
    try{
      const result = await updateUsername(displayName);
      if (result.success) {
        toast.success("Name updated successfully");
        setDisplayName("");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to update name");
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
    }
    finally {
      setIsSavingName(false);
      setNameChanged(false);
    }
  };

  const handleSaveEmail = async () => {
    setIsSavingEmail(true);
    try{
      const result = await updateEmail(currentPassword, displayEmail);
      if (result.success) {
        toast.success("Email updated successfully");
        setDisplayEmail("");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to update email");
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
    }
    finally {
      setIsSavingEmail(false);
      setEmailChanged(false);
    }
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  const tabs = [
    { id: "general" as SettingsTab, label: "General", icon: SettingsIcon },
    { id: "account" as SettingsTab, label: "Account", icon: UserCircle },
    { id: "personalization" as SettingsTab, label: "Personalization", icon: User },
    { id: "privacy" as SettingsTab, label: "Privacy & Security", icon: Lock },
    { id: "data" as SettingsTab, label: "Data & Storage", icon: Database },
  ];

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl max-h-[85vh] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl z-50 overflow-hidden flex"
          >
            {/* Sidebar Navigation */}
            <div className="w-56 bg-gray-50 dark:bg-slate-950 border-r border-gray-200 dark:border-slate-800 p-4 flex flex-col">
              {/* Header */}
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Settings</h2>
              </div>

              {/* Navigation Tabs */}
              <nav className="flex-1 space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                        activeTab === tab.id
                          ? "bg-white dark:bg-slate-800 text-gray-900 dark:text-white shadow-sm"
                          : "text-gray-600 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-sm font-medium">{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Content Area */}
            <div className="flex-1 flex flex-col">
              {/* Header with Close Button */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-slate-800">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {tabs.find((t) => t.id === activeTab)?.label}
                </h3>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
                  aria-label="Close settings"
                >
                  <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* General Tab */}
                {activeTab === "general" && (
                  <>
                    {/* Theme */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Theme</h4>
                      <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                        <div className="flex items-center gap-3">
                          {mounted && theme === "light" ? (
                            <Moon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                          ) : (
                            <Sun className="w-5 h-5 text-gray-300" />
                          )}
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {mounted && theme === "light" ? "Dark Mode" : "Light Mode"}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {mounted && theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={toggleTheme}
                          className={`relative w-12 h-7 rounded-full transition-colors ${
                            mounted && theme === "dark"
                              ? "bg-gradient-to-r from-cyan-500 to-blue-500"
                              : "bg-gray-300"
                          }`}
                        >
                          <motion.div
                            animate={{ x: mounted && theme === "dark" ? 26 : 2 }}
                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                            className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                          />
                        </button>
                      </div>
                    </div>

                    {/* Language & Region */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Language & Region</h4>
                      <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Globe className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                            <div>
                              <p className="text-sm font-medium text-gray-900 dark:text-white">Language</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Choose your preferred language
                              </p>
                            </div>
                          </div>
                          <select
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            className="px-3 py-1.5 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                          >
                            <option>English</option>
                            <option>Slovenčina</option>
                            <option>Čeština</option>
                            <option>Deutsch</option>
                            <option>Français</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Voice & Audio */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Voice & Audio</h4>
                      <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Volume2 className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                            <div>
                              <p className="text-sm font-medium text-gray-900 dark:text-white">Voice Responses</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Enable AI to speak responses
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => setVoiceEnabled(!voiceEnabled)}
                            className={`relative w-12 h-7 rounded-full transition-colors ${
                              voiceEnabled
                                ? "bg-gradient-to-r from-cyan-500 to-blue-500"
                                : "bg-gray-300"
                            }`}
                          >
                            <motion.div
                              animate={{ x: voiceEnabled ? 26 : 2 }}
                              transition={{ type: "spring", stiffness: 500, damping: 30 }}
                              className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                            />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Notifications */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Notifications</h4>
                      <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Bell className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                            <div>
                              <p className="text-sm font-medium text-gray-900 dark:text-white">Push Notifications</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Receive updates and alerts
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => setNotifications(!notifications)}
                            className={`relative w-12 h-7 rounded-full transition-colors ${
                              notifications
                                ? "bg-gradient-to-r from-cyan-500 to-blue-500"
                                : "bg-gray-300"
                            }`}
                          >
                            <motion.div
                              animate={{ x: notifications ? 26 : 2 }}
                              transition={{ type: "spring", stiffness: 500, damping: 30 }}
                              className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Account Tab */}
                {activeTab === "account" && (
                  <>
                    {/* Display Name */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Display Name</h4>
                      <div className="relative">
                        <input
                          type="text"
                          value={displayName}
                          onChange={(e) => {
                            setDisplayName(e.target.value);
                            setNameChanged(true);
                          }}
                          placeholder={profile.full_name || "Your Name"}
                          disabled={isSavingName}
                          className="w-full px-4 py-3 pr-12 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 rounded-xl text-gray-900 dark:text-white placeholder:text-gray-400 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                        <AnimatePresence>
                          {shouldShowSaveIcon && !isSavingName && (
                            <motion.button
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.8 }}
                              transition={{ duration: 0.15 }}
                              onClick={handleSaveName}
                              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors"
                              aria-label="Save name"
                            >
                              <Save className="w-5 h-5" />
                            </motion.button>
                          )}
                          {isSavingName && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="absolute right-3 top-1/2 -translate-y-1/2"
                            >
                              <div className="w-5 h-5 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        This is how you&apos;ll appear to others
                      </p>
                    </div>

                    {/* Email */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Email Address</h4>
                      <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {/* Email will be displayed here */}
                              your.email@example.com
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Used for login and notifications
                            </p>
                          </div>
                          <button className="px-4 py-2 text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors">
                            Change
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Password */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Password</h4>
                      <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              ••••••••••••
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Last changed 30 days ago
                            </p>
                          </div>
                          <button className="px-4 py-2 text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors">
                            Change
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Personalization Tab */}
                {activeTab === "personalization" && (
                  <>
                    {/* Avatar */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Profile Picture</h4>
                      <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                        <div className="flex items-center gap-4">
                          <div className="relative group">
                            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white text-2xl font-semibold overflow-hidden">
                              {/* Avatar preview will go here */}
                              <span>AH</span>
                            </div>
                            <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <Upload className="w-6 h-6 text-white" />
                            </div>
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                              Change your avatar
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                              JPG, PNG or WEBP. Max 3MB.
                            </p>
                            <input
                              type="file"
                              id="avatar-upload"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) => {
                                // Your upload handler will go here
                                console.log("File selected:", e.target.files?.[0]);
                              }}
                            />
                            <label
                              htmlFor="avatar-upload"
                              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg hover:from-cyan-600 hover:to-blue-600 transition-all cursor-pointer"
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
                      
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="space-y-4"
                      >
                        {/* Gender */}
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
                          disabled={isSavingPreferences}
                        />

                        {/* Age Range */}
                        <CustomSelect
                          label="Age Range"
                          value={ageRange}
                          onChange={setAgeRange}
                          options={AGE_OPTIONS.map(opt => ({
                            value: opt.value,
                            label: opt.label,
                            description: `Styles for ${opt.label} age group`,
                          }))}
                          placeholder="Select your age range"
                          disabled={isSavingPreferences}
                        />

                        {/* Style Goals */}
                        <MultiSelect
                          label="Style Goals"
                          values={styleGoals}
                          onChange={setStyleGoals}
                          options={STYLE_GOALS.map(goal => ({
                            value: goal.value,
                            label: goal.label,
                            description: `Focus on ${goal.label.toLowerCase()}`,
                          }))}
                          placeholder="What are your style goals?"
                          disabled={isSavingPreferences}
                          maxSelections={4}
                        />

                        {/* Style Vibes */}
                        <MultiSelect
                          label="Style Vibes"
                          values={styleVibes}
                          onChange={setStyleVibes}
                          options={STYLE_VIBES.map(vibe => ({
                            value: vibe.value,
                            label: vibe.label,
                            description: `${vibe.label} aesthetic`,
                          }))}
                          placeholder="Select your preferred style vibes"
                          disabled={isSavingPreferences}
                        />

                        {/* Color Palettes */}
                        <MultiSelect
                          label="Color Palettes"
                          values={colorPalettes}
                          onChange={setColorPalettes}
                          options={COLOR_PALETTES.map(palette => ({
                            value: palette.name,
                            label: palette.name,
                            description: palette.keywords,
                          }))}
                          placeholder="Choose your favorite color palettes"
                          disabled={isSavingPreferences}
                        />

                        {/* Budget Range */}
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
                          disabled={isSavingPreferences}
                        />

                        {/* Save Button */}
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            // Your save preferences handler will go here
                            setIsSavingPreferences(true);
                            // Simulate save
                            setTimeout(() => {
                              setIsSavingPreferences(false);
                            }, 1500);
                          }}
                          disabled={isSavingPreferences}
                          className="w-full px-4 py-3 text-sm font-medium text-white bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg hover:from-cyan-600 hover:to-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                          {isSavingPreferences ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Save className="w-4 h-4" />
                              Save Preferences
                            </>
                          )}
                        </motion.button>
                      </motion.div>
                    </div>

                    {/* Accent Color */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Accent Color</h4>
                      <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">Default (Cyan/Blue)</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Customize your interface colors
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 shadow-lg border-2 border-white dark:border-slate-700" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Privacy & Security Tab */}
                {activeTab === "privacy" && (
                  <>
                    {/* Data Collection */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Data Collection</h4>
                      <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Shield className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                            <div>
                              <p className="text-sm font-medium text-gray-900 dark:text-white">Usage Analytics</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Help improve AI by sharing usage data
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => setDataCollection(!dataCollection)}
                            className={`relative w-12 h-7 rounded-full transition-colors ${
                              dataCollection
                                ? "bg-gradient-to-r from-cyan-500 to-blue-500"
                                : "bg-gray-300"
                            }`}
                          >
                            <motion.div
                              animate={{ x: dataCollection ? 26 : 2 }}
                              transition={{ type: "spring", stiffness: 500, damping: 30 }}
                              className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                            />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Account Actions */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Account</h4>
                      <div className="space-y-2">
                        <button className="w-full p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors group text-left">
                          <div className="flex items-center gap-3">
                            <Trash2 className="w-5 h-5 text-gray-700 dark:text-gray-300 group-hover:text-red-500" />
                            <div>
                              <p className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-red-500">
                                Clear Chat History
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Delete all conversations permanently
                              </p>
                            </div>
                          </div>
                        </button>
                      </div>
                    </div>

                    {/* Privacy Links */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Legal</h4>
                      <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl space-y-2">
                        <a
                          href="/privacy"
                          className="block text-sm text-cyan-500 hover:text-cyan-600 dark:text-cyan-400 dark:hover:text-cyan-300"
                        >
                          Privacy Policy →
                        </a>
                        <a
                          href="/terms"
                          className="block text-sm text-cyan-500 hover:text-cyan-600 dark:text-cyan-400 dark:hover:text-cyan-300"
                        >
                          Terms of Service →
                        </a>
                      </div>
                    </div>
                  </>
                )}

                {/* Data & Storage Tab */}
                {activeTab === "data" && (
                  <>
                    {/* Export Data */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Export</h4>
                      <button className="w-full p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700/50 transition-colors text-left">
                        <div className="flex items-center gap-3">
                          <Download className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">Export Chat Data</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Download all your conversations as JSON
                            </p>
                          </div>
                        </div>
                      </button>
                    </div>

                    {/* About */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">About</h4>
                      <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Version</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">1.0.0 Beta</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Last Updated</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">October 2025</span>
                        </div>
                      </div>
                    </div>
                  </>
                )}

              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
