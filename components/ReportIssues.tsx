"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, AlertCircle, Bug, Lightbulb, Send, CheckCircle } from "lucide-react";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

export function ReportIssues() {
  const router = useRouter();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    type: "",
    title: "",
    description: "",
    priority: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In production, this would send to backend/Supabase
    console.log("Issue reported:", formData);
    setSubmitted(true);
    setTimeout(() => {
      router.push("/");
    }, 3000);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-100 via-cyan-50 to-blue-100 dark:from-slate-900 dark:via-slate-800 dark:to-blue-950 transition-colors duration-300 flex items-center justify-center px-6">
        <Card className="max-w-md w-full p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 text-center">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-2xl text-gray-900 dark:text-white mb-3">
            Thank You!
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Your {formData.type === "bug" ? "bug report" : "feedback"} has been submitted. We'll investigate and keep you updated.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
            Redirecting to homepage...
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-100 via-cyan-50 to-blue-100 dark:from-slate-900 dark:via-slate-800 dark:to-blue-950 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-6 py-20">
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
            <AlertCircle className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span className="text-cyan-700 dark:text-cyan-300">Help Us Improve</span>
          </div>
          <h1 className="text-4xl lg:text-5xl tracking-tight text-gray-900 dark:text-white transition-colors mb-4">
            Report Issues & Feedback
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Found a bug or have a suggestion? Your input helps make StyleAI better for everyone.
          </p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="p-6 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 text-center">
            <div className="text-3xl text-cyan-600 dark:text-cyan-400 mb-2">247</div>
            <div className="text-gray-600 dark:text-gray-300">Issues Resolved</div>
          </Card>
          <Card className="p-6 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 text-center">
            <div className="text-3xl text-cyan-600 dark:text-cyan-400 mb-2">24hrs</div>
            <div className="text-gray-600 dark:text-gray-300">Avg. Response Time</div>
          </Card>
          <Card className="p-6 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 text-center">
            <div className="text-3xl text-cyan-600 dark:text-cyan-400 mb-2">89</div>
            <div className="text-gray-600 dark:text-gray-300">Features from Feedback</div>
          </Card>
        </div>

        {/* Form */}
        <Card className="p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50">
          <Tabs defaultValue="bug" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="bug" className="flex items-center gap-2">
                <Bug className="w-4 h-4" />
                Report Bug
              </TabsTrigger>
              <TabsTrigger value="feedback" className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4" />
                Suggest Feature
              </TabsTrigger>
            </TabsList>

            <TabsContent value="bug">
              <form onSubmit={(e) => { setFormData({ ...formData, type: "bug" }); handleSubmit(e); }} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="bug-email">Email (optional)</Label>
                  <Input
                    id="bug-email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-600"
                  />
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    We'll update you on the fix (optional)
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bug-title">Bug Title</Label>
                  <Input
                    id="bug-title"
                    placeholder="e.g., 'Photos won't upload' or 'Dark mode not working'"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    className="bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-600"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bug-priority">Priority</Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value) => setFormData({ ...formData, priority: value })}
                    required
                  >
                    <SelectTrigger className="bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-600">
                      <SelectValue placeholder="How critical is this issue?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low - Minor annoyance</SelectItem>
                      <SelectItem value="medium">Medium - Affects some features</SelectItem>
                      <SelectItem value="high">High - Can't use main features</SelectItem>
                      <SelectItem value="critical">Critical - App is unusable</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bug-description">Description</Label>
                  <Textarea
                    id="bug-description"
                    placeholder="What happened? What were you doing when you encountered this bug? Include steps to reproduce if possible."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                    rows={6}
                    className="bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-600 resize-none"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-linear-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 text-white border-0 h-12 flex items-center justify-center gap-2"
                >
                  Submit Bug Report
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="feedback">
              <form onSubmit={(e) => { setFormData({ ...formData, type: "feedback" }); handleSubmit(e); }} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="feedback-email">Email (optional)</Label>
                  <Input
                    id="feedback-email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-600"
                  />
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    We'll credit you if we build your idea!
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="feedback-title">Feature Title</Label>
                  <Input
                    id="feedback-title"
                    placeholder="e.g., 'Virtual try-on' or 'Budget tracking'"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    className="bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-600"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="feedback-category">Category</Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value) => setFormData({ ...formData, priority: value })}
                    required
                  >
                    <SelectTrigger className="bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-600">
                      <SelectValue placeholder="What type of feature?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new-feature">New Feature</SelectItem>
                      <SelectItem value="improvement">Improvement to Existing Feature</SelectItem>
                      <SelectItem value="integration">Third-Party Integration</SelectItem>
                      <SelectItem value="ui-ux">UI/UX Enhancement</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="feedback-description">Description</Label>
                  <Textarea
                    id="feedback-description"
                    placeholder="Describe your idea. What problem does it solve? How would you use it?"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                    rows={6}
                    className="bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-600 resize-none"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-linear-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 text-white border-0 h-12 flex items-center justify-center gap-2"
                >
                  Submit Feedback
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </Card>

        {/* Help Section */}
        <Card className="mt-8 p-6 bg-linear-to-r from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20 backdrop-blur-lg border border-cyan-200/50 dark:border-cyan-700/50">
          <h3 className="text-gray-900 dark:text-white mb-3">Before Reporting</h3>
          <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-2">
            <li>• Check our <button onClick={() => router.push("/faq")} className="text-cyan-600 dark:text-cyan-400 hover:underline">FAQ</button> to see if your issue is already addressed</li>
            <li>• Include screenshots if possible (you can attach them via email to bugs@styleai.app)</li>
            <li>• Mention your browser and device (e.g., "Chrome on MacBook Pro")</li>
            <li>• Be specific - detailed reports help us fix issues faster!</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}

