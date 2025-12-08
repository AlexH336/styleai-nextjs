"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, HelpCircle } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import { Card } from "./ui/card";

export function FAQ() {
  const router = useRouter();

  const faqCategories = [
    {
      category: "Getting Started",
      questions: [
        {
          question: "How do I join the beta?",
          answer: "Click 'Join Beta Waitlist' on our homepage and provide your email. We're currently onboarding users in batches, and you'll receive an invite within 7-14 days based on capacity.",
        },
        {
          question: "Is StyleAI free during beta?",
          answer: "Yes! The beta is completely free. We want your honest feedback to improve the product. Once we launch publicly, we'll offer a free tier and premium plans with advanced features.",
        },
        {
          question: "What devices are supported?",
          answer: "Currently, StyleAI works on any modern web browser (Chrome, Safari, Firefox, Edge). We're developing native iOS and Android apps, launching in Q3 2025.",
        },
      ],
    },
    {
      category: "Features & Functionality",
      questions: [
        {
          question: "How does the AI analyze my wardrobe?",
          answer: "You upload photos of your clothing items, and our AI identifies colors, patterns, styles, and categories. It learns your preferences over time and suggests outfits based on weather, occasion, and your calendar.",
        },
        {
          question: "Can StyleAI integrate with my calendar?",
          answer: "Yes! You can connect Google Calendar or Apple Calendar (optional). StyleAI will suggest work-appropriate outfits for meetings, casual looks for weekends, and special event attire based on your schedule.",
        },
        {
          question: "How accurate are the outfit suggestions?",
          answer: "Our AI has a 94% user satisfaction rate. The more you use StyleAI and provide feedback (thumbs up/down), the better it understands your style. Beta users report finding perfect outfits 8/10 times.",
        },
        {
          question: "Does it help with shopping?",
          answer: "Yes! StyleAI identifies gaps in your wardrobe and suggests specific items to buy. It can also help you avoid duplicate purchases by showing similar items you already own.",
        },
      ],
    },
    {
      category: "Privacy & Security",
      questions: [
        {
          question: "Who can see my wardrobe photos?",
          answer: "Only you. Your wardrobe photos are private and encrypted. We don't share them with anyone, and our AI processes them securely. We will never sell your data to third parties.",
        },
        {
          question: "Can I delete my data?",
          answer: "Absolutely. You can delete your entire account and all associated data anytime through account settings. All photos and personal information will be permanently removed within 7 days.",
        },
        {
          question: "Do you use my photos to train AI for other users?",
          answer: "No. Your photos are used solely to provide recommendations to you. We train our models on anonymized, aggregated data with explicit user consent only.",
        },
      ],
    },
    {
      category: "Pricing & Plans",
      questions: [
        {
          question: "What happens after beta ends?",
          answer: "Beta users will get 6 months free on our Premium plan when we launch publicly (estimated Q4 2025). You'll receive advance notice before any pricing begins.",
        },
        {
          question: "Will there be a free plan after launch?",
          answer: "Yes! We'll offer a free tier with limited outfit suggestions and a premium tier with unlimited suggestions, shopping assistance, and advanced features.",
        },
        {
          question: "Can I cancel anytime?",
          answer: "Yes. No contracts or commitments. If you subscribe to a paid plan in the future, you can cancel anytime and keep access until your billing period ends.",
        },
      ],
    },
    {
      category: "Technical Issues",
      questions: [
        {
          question: "My photos won't upload. What should I do?",
          answer: "Ensure your photos are under 10MB each and in JPG, PNG, or HEIC format. Try clearing your browser cache or using a different browser. Still stuck? Contact us at support@styleai.app.",
        },
        {
          question: "The AI suggestions don't match my style. Help!",
          answer: "It takes 5-7 days for the AI to learn your preferences. Use the thumbs up/down feedback on every suggestion. Also, complete your style profile quiz in settings for better accuracy.",
        },
        {
          question: "How do I report a bug?",
          answer: "Visit our 'Report Issues' page or email bugs@styleai.app. Include screenshots and a description of what happened. We usually respond within 24 hours during beta.",
        },
      ],
    },
  ];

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
            <HelpCircle className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span className="text-cyan-700 dark:text-cyan-300">Help Center</span>
          </div>
          <h1 className="text-4xl lg:text-5xl tracking-tight text-gray-900 dark:text-white transition-colors mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Everything you need to know about StyleAI beta
          </p>
        </div>

        {/* FAQ Categories */}
        <div className="space-y-8">
          {faqCategories.map((category, index) => (
            <Card
              key={index}
              className="p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 transition-colors"
            >
              <h2 className="text-2xl text-gray-900 dark:text-white mb-6">
                {category.category}
              </h2>
              <Accordion type="single" collapsible className="space-y-4">
                {category.questions.map((faq, faqIndex) => (
                  <AccordionItem
                    key={faqIndex}
                    value={`${index}-${faqIndex}`}
                    className="border border-gray-200/50 dark:border-slate-700/50 rounded-lg px-6 bg-gray-50/50 dark:bg-slate-700/30"
                  >
                    <AccordionTrigger className="text-left text-gray-900 dark:text-white hover:no-underline">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-gray-600 dark:text-gray-300 pt-2">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Card>
          ))}
        </div>

        {/* Still Have Questions CTA */}
        <Card className="mt-12 p-8 bg-linear-to-r from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20 backdrop-blur-lg border border-cyan-200/50 dark:border-cyan-700/50 text-center">
          <h3 className="text-2xl text-gray-900 dark:text-white mb-3">
            Still Have Questions?
          </h3>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            Can't find what you're looking for? Our team is here to help.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => router.push("/contact")}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-linear-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 text-white rounded-lg transition-all"
            >
              Contact Support
            </button>
            <button
              onClick={() => router.push("/report-issues")}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white dark:bg-slate-700 hover:bg-gray-50 dark:hover:bg-slate-600 text-gray-900 dark:text-white border border-gray-300 dark:border-slate-600 rounded-lg transition-all"
            >
              Report an Issue
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
