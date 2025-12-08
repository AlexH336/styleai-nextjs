"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "./ui/button";
import { Sparkles, Moon, Sun, MessageSquare, LogOut } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { signout } from "@/app/(auth)/actions";
import { useUser } from "@/contexts/userContext";
interface NavbarProps {
  demoSectionRef?: React.RefObject<HTMLElement | null>;

}

export function Navbar({ demoSectionRef }: NavbarProps) {
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [pastDemo, setPastDemo] = useState(false);
  const [mounted, setMounted] = useState(false);
  const user = useUser();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      // Check if user has scrolled down
      const scrollPosition = window.scrollY;
      setScrolled(scrollPosition > 50);

      // Check if user has scrolled past demo section
      if (demoSectionRef?.current) {
        const demoRect = demoSectionRef.current.getBoundingClientRect();
        const demoBottom = demoRect.bottom + window.scrollY;
        setPastDemo(scrollPosition > demoBottom - 100);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [demoSectionRef]);

  const scrollToDemo = () => {
    demoSectionRef?.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <nav className="fixed top-4 left-0 right-0 z-50 px-6 lg:px-8">
      <div className={`mx-auto bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg border border-gray-200/50 dark:border-slate-700/50 rounded-full shadow-lg shadow-gray-200/50 dark:shadow-slate-900/50 transition-all duration-500 ${
        !scrolled ? "max-w-7xl px-6 lg:px-8 py-4" : pastDemo ? "max-w-2xl px-6 py-2" : "max-w-xs px-4 py-2"
      }`}>
        <div className={`flex items-center transition-all duration-500 ${
          pastDemo && scrolled ? "justify-between" : "justify-between"
        } ${scrolled ? "h-10" : "h-12"}`}>
          {/* Logo */}
          <div className={`flex items-center gap-2 transition-all duration-500 ${
            pastDemo && scrolled ? "shrink-0" : ""
          }`}>
            <div className={`rounded-lg bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center transition-all duration-500 ${
              scrolled ? "w-7 h-7" : "w-8 h-8"
            }`}>
              <Sparkles className={`text-white transition-all duration-500 ${
                scrolled ? "w-4 h-4" : "w-5 h-5"
              }`} />
            </div>
            <span className={`font-semibold text-gray-900 dark:text-white transition-all duration-500 ${
              scrolled ? "text-sm" : ""
            }`}>StyleAI</span>
          </div>

          {/* Center Section - Mini Chat (appears when past demo AND scrolled) */}
          <div className={`transition-all duration-500 ${
            pastDemo && scrolled ? "opacity-100 scale-100 flex absolute left-1/2 -translate-x-1/2" : "opacity-0 scale-95 pointer-events-none absolute"
          }`}>
            <button
              onClick={scrollToDemo}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-linear-to-r from-cyan-50 to-blue-50 dark:from-cyan-900/30 dark:to-blue-900/30 border border-cyan-200/50 dark:border-cyan-700/50 hover:from-cyan-100 hover:to-blue-100 dark:hover:from-cyan-900/40 dark:hover:to-blue-900/40 transition-all group"
            >
              <MessageSquare className="w-4 h-4 text-cyan-500" />
              <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 whitespace-nowrap">
                Ask AI Stylist...
              </span>
            </button>
          </div>

          {/* Navigation Links - fade out when scrolled */}
          <div className={`hidden md:flex items-center gap-8 transition-all duration-500 ${
            scrolled ? "opacity-0 scale-95 pointer-events-none w-0 overflow-hidden" : "opacity-100 scale-100"
          }`}>
            <a href="#home" className="text-gray-600 dark:text-gray-300 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors whitespace-nowrap">
              Home
            </a>
            <a href="#features" className="text-gray-600 dark:text-gray-300 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors whitespace-nowrap">
              Features
            </a>
            <a href="#pricing" className="text-gray-600 dark:text-gray-300 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors whitespace-nowrap">
              Pricing
            </a>
            <a href="#demo" className="text-gray-600 dark:text-gray-300 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors whitespace-nowrap">
              Demo
            </a>
          </div>

          {/* Right Section - Theme Toggle & CTA */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle Button - hide when scrolled */}
            <button
              onClick={toggleTheme}
              className={`rounded-full bg-white/70 dark:bg-slate-700/70 backdrop-blur-md border border-gray-200/50 dark:border-slate-600/50 flex items-center justify-center hover:bg-white dark:hover:bg-slate-700 transition-all duration-500 ${
                scrolled ? "w-0 h-0 opacity-0 pointer-events-none overflow-hidden" : "w-10 h-10 opacity-100"
              }`}
              aria-label="Toggle theme"
            >
              {mounted ? (
                theme === "light" ? (
                  <Moon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                ) : (
                  <Sun className="w-5 h-5 text-gray-300" />
                )
              ) : (
                <div className="w-5 h-5" />
              )}
            </button>
              {user ? ( 
              <button
                onClick={() => signout()}
                className={`flex items-center gap-1.5 rounded-lg bg-orange-50/50 dark:bg-orange-900/10 text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all duration-300 whitespace-nowrap ${
                scrolled ? "text-sm px-2 py-1" : "px-2.5 py-1.5"
                }`}
                >
                <LogOut className={scrolled ? "w-3 h-3" : "w-3.5 h-3.5"} />
                <span>Sign Out</span>
              </button> ): (
              <button 
                onClick={() => router.push("/sign-in")}
                className={`text-gray-600 dark:text-gray-300 hover:text-cyan-500 dark:hover:text-cyan-400 transition-all duration-300 whitespace-nowrap ${
                  scrolled ? "text-sm" : ""
                }`}
              >
                Sign In
              </button> )}
            
            {/* CTA Button */}
            <Button 
              onClick={() => router.push("/sign-up")}
              className={`bg-linear-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 text-white border-0 transition-all duration-500 whitespace-nowrap ${
                scrolled ? "h-9 px-4 text-sm" : ""
              }`}
            >
              Try Free
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}

