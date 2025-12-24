"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Moon, Sun, Globe, Volume2, Bell, Shield, Trash2, Download, Settings as SettingsIcon, User, Lock, Database, UserCircle } from "lucide-react";
import { useTheme } from "../ThemeProvider";
import { createPortal } from "react-dom";
import { useProfile } from "@/contexts/userContext";
import ChangeNameModal from "./ChangeNameModal";
import ChangeEmailModal from "./ChangeEmailModal";
import ChangePasswordModal from "./ChangePasswordModal";
import EditPreferencesModal from "./EditPreferencesModal";
import DeleteAccountModal from "./DeleteAccountModal";
import Image from "next/image";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type SettingsTab = "general" | "account" | "personalization" | "privacy" | "data";

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");

  // Modal visibility state
  const [isChangeNameModalOpen, setIsChangeNameModalOpen] = useState(false);
  const [isChangeEmailModalOpen, setIsChangeEmailModalOpen] = useState(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
  const [isEditPreferencesModalOpen, setIsEditPreferencesModalOpen] = useState(false);
  const [isDeleteAccountModalOpen, setIsDeleteAccountModalOpen] = useState(false);

  // Settings state
  const [language, setLanguage] = useState("English");
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [dataCollection, setDataCollection] = useState(true);

  const profile = useProfile();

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
                      <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {profile.full_name || "No name set"}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              This is how you&apos;ll appear to others
                            </p>
                          </div>
                          <button 
                            onClick={() => setIsChangeNameModalOpen(true)}
                            className="px-4 py-2 text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors"
                          >
                            Change
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Email */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Email Address</h4>
                      <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {profile.email || "your.email@example.com"}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Used for login and notifications
                            </p>
                          </div>
                          <button 
                            onClick={() => setIsChangeEmailModalOpen(true)}
                            className="px-4 py-2 text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors"
                          >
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
                          <button 
                            onClick={() => setIsChangePasswordModalOpen(true)}
                            className="px-4 py-2 text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors"
                          >
                            Change
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Delete Account */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Account Deletion</h4>
                      <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-900/50">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-red-900 dark:text-red-100">
                              Delete Account
                            </p>
                            <p className="text-xs text-red-700 dark:text-red-300 mt-1">
                              Permanently delete your account and all data
                            </p>
                          </div>
                          <button 
                            onClick={() => setIsDeleteAccountModalOpen(true)}
                            className="px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Personalization Tab */}
                {activeTab === "personalization" && (
                  <>
                    {/* Style Preferences & Avatar */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Style Preferences & Avatar</h4>
                      <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              {/* Avatar preview */}
                              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white text-sm font-semibold overflow-hidden">
                                {profile.avatar_url ? (
                                  <Image 
                                    src={profile.avatar_url} 
                                    alt="Profile Picture" 
                                    width={48} 
                                    height={48} 
                                    className="w-full h-full object-cover" 
                                  />
                                ) : (
                                  <span>{profile.full_name?.charAt(0) || "U"}</span>
                                )}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                  Profile Picture & Style Settings
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  Gender, age range, style goals, vibes, colors, and budget
                                </p>
                              </div>
                            </div>
                            {/* Current preferences summary */}
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <div>
                                <span className="text-gray-500 dark:text-gray-400">Gender:</span>
                                <span className="ml-1 text-gray-900 dark:text-white">{profile.gender || "Not set"}</span>
                              </div>
                              <div>
                                <span className="text-gray-500 dark:text-gray-400">Age Range:</span>
                                <span className="ml-1 text-gray-900 dark:text-white">{profile.age_range || "Not set"}</span>
                              </div>
                              <div>
                                <span className="text-gray-500 dark:text-gray-400">Budget:</span>
                                <span className="ml-1 text-gray-900 dark:text-white">{profile.budget_range || "Not set"}</span>
                              </div>
                              <div>
                                <span className="text-gray-500 dark:text-gray-400">Style Goals:</span>
                                <span className="ml-1 text-gray-900 dark:text-white">{profile.style_goals?.length || 0} selected</span>
                              </div>
                            </div>
                          </div>
                          <button 
                            onClick={() => setIsEditPreferencesModalOpen(true)}
                            className="px-4 py-2 text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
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

  return (
    <>
      {createPortal(modalContent, document.body)}
      <ChangeNameModal 
        isOpen={isChangeNameModalOpen}
        onClose={() => setIsChangeNameModalOpen(false)}
        currentName={profile.full_name || ""}
      />
      <ChangeEmailModal 
        isOpen={isChangeEmailModalOpen}
        onClose={() => setIsChangeEmailModalOpen(false)}
        currentEmail={profile.email || "your.email@example.com"}
      />
      <ChangePasswordModal 
        isOpen={isChangePasswordModalOpen}
        onClose={() => setIsChangePasswordModalOpen(false)}
      />
      <EditPreferencesModal 
        isOpen={isEditPreferencesModalOpen}
        onClose={() => setIsEditPreferencesModalOpen(false)}
        currentPreferences={{
          gender: profile.gender || "",
          ageRange: profile.age_range || "",
          styleGoals: profile.style_goals || [],
          styleVibes: profile.style_vibes || [],
          colorPalettes: profile.color_palettes || [],
          budgetRange: profile.budget_range || "",
          avatarUrl: profile.avatar_url || undefined,
        }}
      />
      <DeleteAccountModal 
        isOpen={isDeleteAccountModalOpen}
        onClose={() => setIsDeleteAccountModalOpen(false)}
      />
    </>
  );
}
