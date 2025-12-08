"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Circle, Sparkles, Calendar, TrendingUp } from "lucide-react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";

export function Roadmap() {
  const router = useRouter();

  const roadmapItems = [
    {
      quarter: "Q4 2024",
      status: "completed",
      items: [
        { title: "AI Wardrobe Analysis", description: "Upload and catalog your entire wardrobe", done: true },
        { title: "Daily Outfit Suggestions", description: "Weather-based outfit recommendations", done: true },
        { title: "Beta Launch", description: "Invite-only beta program with 2,847 users", done: true },
      ],
    },
    {
      quarter: "Q1 2025",
      status: "completed",
      items: [
        { title: "Calendar Integration", description: "Outfit suggestions based on your schedule", done: true },
        { title: "Style Profile Quiz", description: "Personalized style assessment", done: true },
        { title: "Dark Mode", description: "Beautiful dark theme support", done: true },
      ],
    },
    {
      quarter: "Q2 2025",
      status: "in-progress",
      items: [
        { title: "Shopping Assistant", description: "AI-powered purchase recommendations", done: true },
        { title: "Outfit Sharing", description: "Share your favorite looks with friends", done: false },
        { title: "Mobile App (iOS)", description: "Native iOS application", done: false },
      ],
    },
    {
      quarter: "Q3 2025",
      status: "planned",
      items: [
        { title: "Virtual Try-On", description: "AR-powered outfit visualization", done: false },
        { title: "Sustainability Score", description: "Track environmental impact of choices", done: false },
        { title: "Mobile App (Android)", description: "Native Android application", done: false },
      ],
    },
    {
      quarter: "Q4 2025",
      status: "planned",
      items: [
        { title: "Personal Stylist Chat", description: "Real-time AI stylist conversations", done: false },
        { title: "Wardrobe Analytics", description: "Insights on usage, gaps, and trends", done: false },
        { title: "Public Launch", description: "Open to all users worldwide", done: false },
      ],
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      case "in-progress":
        return "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-800/30 dark:text-gray-400";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "completed":
        return "Completed";
      case "in-progress":
        return "In Progress";
      default:
        return "Planned";
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-100 via-cyan-50 to-blue-100 dark:from-slate-900 dark:via-slate-800 dark:to-blue-950 transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-6 py-20">
        {/* Back Button */}
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to home</span>
        </button>

        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-100/50 dark:bg-cyan-900/30 backdrop-blur-sm rounded-full border border-cyan-200/50 dark:border-cyan-700/50 transition-colors mb-6">
            <TrendingUp className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span className="text-cyan-700 dark:text-cyan-300">Product Evolution</span>
          </div>
          <h1 className="text-4xl lg:text-5xl tracking-tight text-gray-900 dark:text-white transition-colors mb-4">
            Product Roadmap
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Our journey from beta to the world&apos;s best AI stylist. Transparent updates on what we&apos;re building next.
          </p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="p-6 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 text-center">
            <div className="text-3xl text-cyan-600 dark:text-cyan-400 mb-2">8</div>
            <div className="text-gray-600 dark:text-gray-300">Features Completed</div>
          </Card>
          <Card className="p-6 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 text-center">
            <div className="text-3xl text-cyan-600 dark:text-cyan-400 mb-2">3</div>
            <div className="text-gray-600 dark:text-gray-300">In Development</div>
          </Card>
          <Card className="p-6 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 text-center">
            <div className="text-3xl text-cyan-600 dark:text-cyan-400 mb-2">9</div>
            <div className="text-gray-600 dark:text-gray-300">Planned Features</div>
          </Card>
        </div>

        {/* Timeline */}
        <div className="space-y-8">
          {roadmapItems.map((quarter, index) => (
            <Card
              key={quarter.quarter}
              className="p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 transition-colors"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-cyan-100 dark:bg-cyan-900/30">
                    <Calendar className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
                  </div>
                  <div>
                    <h2 className="text-2xl text-gray-900 dark:text-white">{quarter.quarter}</h2>
                  </div>
                </div>
                <Badge className={getStatusColor(quarter.status)}>
                  {getStatusLabel(quarter.status)}
                </Badge>
              </div>

              <div className="space-y-4">
                {quarter.items.map((item, itemIndex) => (
                  <div
                    key={itemIndex}
                    className="flex items-start gap-4 p-4 rounded-lg bg-gray-50/50 dark:bg-slate-700/30 transition-colors"
                  >
                    <div className="mt-1">
                      {item.done ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      ) : (
                        <Circle className="w-5 h-5 text-gray-400 dark:text-gray-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className={`text-gray-900 dark:text-white mb-1 ${item.done ? "" : "opacity-70"}`}>
                        {item.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>

        {/* Beta Feedback CTA */}
        <Card className="mt-12 p-8 bg-linear-to-r from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20 backdrop-blur-lg border border-cyan-200/50 dark:border-cyan-700/50 text-center">
          <Sparkles className="w-12 h-12 text-cyan-600 dark:text-cyan-400 mx-auto mb-4" />
          <h3 className="text-2xl text-gray-900 dark:text-white mb-3">
            Help Shape Our Future
          </h3>
          <p className="text-gray-600 dark:text-gray-300 mb-6 max-w-2xl mx-auto">
            As a beta user, your feedback directly influences our roadmap. Have a feature request or suggestion?
          </p>
          <p className="text-center">
          <button
            onClick={() => router.push("/report-issues")}
            className="inline-flex items-center gap-2 px-6 py-3 bg-linear-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 text-white rounded-lg transition-all"
          >
            Share Your Ideas
          </button>
          </p>
        </Card>
      </div>
    </div>
  );
}
