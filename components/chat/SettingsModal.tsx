"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Moon, Sun, Globe, Volume2, Bell, Shield, Trash2, Download, Settings as SettingsIcon, User, Lock, Database } from "lucide-react";
import { useTheme } from "../ThemeProvider";
import { createPortal } from "react-dom";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type SettingsTab = "general" | "personalization" | "privacy" | "data";

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");

  // Settings state
  const [language, setLanguage] = useState("English");
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [dataCollection, setDataCollection] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  const tabs = [
    { id: "general" as SettingsTab, label: "General", icon: SettingsIcon },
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
                              ? "bg-linear-to-r from-cyan-500 to-blue-500"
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
                                ? "bg-linear-to-r from-cyan-500 to-blue-500"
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
                                ? "bg-linear-to-r from-cyan-500 to-blue-500"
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

                {/* Personalization Tab */}
                {activeTab === "personalization" && (
                  <>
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
                            <div className="w-10 h-10 rounded-full bg-linear-to-br from-cyan-400 to-blue-500 shadow-lg border-2 border-white dark:border-slate-700" />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Profile Settings */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Profile</h4>
                      <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl space-y-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            Display Name
                          </label>
                          <input
                            type="text"
                            defaultValue="Alex Hantak"
                            className="w-full px-3 py-2 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            Email
                          </label>
                          <input
                            type="email"
                            defaultValue="alexhantak825@gmail.com"
                            disabled
                            className="w-full px-3 py-2 bg-gray-100 dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg text-sm text-gray-500 dark:text-gray-400 cursor-not-allowed"
                          />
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
                                ? "bg-linear-to-r from-cyan-500 to-blue-500"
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
