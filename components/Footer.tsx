'use client';
import { useRouter } from "next/navigation";
import { Sparkles, Twitter, Instagram, Linkedin, Github } from "lucide-react";

export function Footer() {
  const router = useRouter();
  return (
    <footer className="bg-linear-to-b from-transparent via-white/20 to-gray-50/30 dark:from-transparent dark:via-slate-900/20 dark:to-slate-950/30 border-t border-gray-200/50 dark:border-slate-800/50 py-12 px-6 lg:px-8 transition-colors">
      <div className="max-w-7xl mx-auto">
        {/* Top Section */}
        <div className="grid md:grid-cols-4 gap-8 mb-12">
          {/* Logo & Description */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-semibold text-gray-900 dark:text-white transition-colors">StyleAI</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 transition-colors mb-4">
              AI fashion assistant that saves you hours every week on outfit planning and shopping.
            </p>
            <div className="flex items-center gap-2 text-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
              </span>
              <span className="text-gray-600 dark:text-gray-400">2,847 beta testers active</span>
            </div>
          </div>

          {/* Links Column 1 */}
          <div>
            <h4 className="mb-4 text-gray-900 dark:text-white transition-colors">Product</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <a href="#features" className="text-gray-600 dark:text-gray-400 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors font-normal">
                  Features
                </a>
              </li>
              <li>
                <a href="#pricing" className="text-gray-600 dark:text-gray-400 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors font-normal">
                  Pricing
                </a>
              </li>
              <li>
                <a href="#demo" className="text-gray-600 dark:text-gray-400 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors font-normal">
                  Demo
                </a>
              </li>
              <li>
                <button
                  onClick={() => router.push("/roadmap")}
                  className="text-gray-600 dark:text-gray-400 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors font-normal"
                >
                  Roadmap
                </button>
              </li>
              <li>
                <button
                  onClick={() => router.push("/faq")}
                  className="text-gray-600 dark:text-gray-400 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors font-normal"
                >
                  FAQ
                </button>
              </li>
            </ul>
          </div>

          {/* Links Column 2 */}
          <div>
            <h4 className="mb-4 text-gray-900 dark:text-white transition-colors">Beta Program</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <button
                  onClick={() => router.push("/sign-up")}
                  className="text-gray-600 dark:text-gray-400 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors font-normal"
                >
                  Join Waitlist
                </button>
              </li>
              <li>
                <button
                  onClick={() => router.push("/contact")}
                  className="text-gray-600 dark:text-gray-400 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors font-normal"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  onClick={() => router.push("/report-issues")}
                  className="text-gray-600 dark:text-gray-400 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors font-normal"
                >
                  Report Issues
                </button>
              </li>
            </ul>
          </div>

          {/* Social Links */}
          <div>
            <h4 className="mb-4 text-gray-900 dark:text-white transition-colors">Follow Us</h4>
            <div className="flex gap-4">
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-gray-100 dark:bg-slate-800 hover:bg-linear-to-br hover:from-cyan-400 hover:to-blue-500 flex items-center justify-center group transition-all"
              >
                <Twitter className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-white transition-colors" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-gray-100 dark:bg-slate-800 hover:bg-linear-to-br hover:from-cyan-400 hover:to-blue-500 flex items-center justify-center group transition-all"
              >
                <Instagram className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-white transition-colors" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-gray-100 dark:bg-slate-800 hover:bg-linear-to-br hover:from-cyan-400 hover:to-blue-500 flex items-center justify-center group transition-all"
              >
                <Linkedin className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-white transition-colors" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-gray-100 dark:bg-slate-800 hover:bg-linear-to-br hover:from-cyan-400 hover:to-blue-500 flex items-center justify-center group transition-all"
              >
                <Github className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-white transition-colors" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="pt-8 border-t border-gray-200/50 dark:border-slate-800/50">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 transition-colors">
              Bachelor&apos;s Thesis Project • Built with AI for Fashion Lovers © 2025
            </p>
            <div className="flex items-center gap-6 text-sm">
              <button
                onClick={() => router.push("/privacy")}
                className="text-gray-600 dark:text-gray-400 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors font-normal"
              >
                Privacy Policy
              </button>
              <button
                onClick={() => router.push("/terms")}
                className="text-gray-600 dark:text-gray-400 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors font-normal"
              >
                Terms of Service
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
