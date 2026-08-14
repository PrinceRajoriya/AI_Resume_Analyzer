import type { Metadata } from "next";
import "./globals.css";
import { QuickNavDock } from "@/components/navigation/QuickNavDock";
import { AiChatDrawer } from "@/components/chat/AiChatDrawer";

export const metadata: Metadata = {
  title: "ResumeAI - Next-Gen Career Intelligence & ATS Optimization",
  description:
    "Production-grade ATS Resume Scoring, Action-Driven Bullet Optimizer, Tailored Cover Letters, and Enterprise Multi-Identity Authentication.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#080c14] text-slate-100 antialiased font-sans selection:bg-indigo-500/30 selection:text-indigo-200 min-h-screen flex flex-col relative">
        {children}

        {/* AI Career & Resume Assistant Side Chatbot */}
        <AiChatDrawer />

        {/* Floating Quick Page Navigator */}
        <QuickNavDock />
      </body>
    </html>
  );
}
