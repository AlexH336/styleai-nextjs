import type { Metadata } from "next";
import "../globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "sonner";

import { getCookieStatus } from "@/lib/actions";
import { CookieGate } from "@/components/toasts/CookieGate";

export const metadata: Metadata = {
  title: "StyleAI - Your AI Personal Stylist",
  description: "Stop wasting 3 hours per week deciding what to wear. StyleAI analyzes your wardrobe, weather, and calendar to suggest outfits in seconds.",
  keywords: ["AI stylist", "fashion", "wardrobe", "outfit planner", "personal stylist", "AI fashion assistant"],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const CookieStatus = await getCookieStatus();
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Toaster
          duration={Infinity}
          />
          <CookieGate cookie_status={CookieStatus} />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
