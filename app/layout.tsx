import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/fraunces";
import "./globals.css";
import { AppProvider } from "@/lib/store";
import Background from "@/components/Background";

export const metadata: Metadata = {
  title: "OncoQuiz — Oncology board-style question bank",
  description:
    "Practice 1,500+ oncology MCQs from Tumor Board Review and DeVita, Hellman & Rosenberg's PPO Review.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#070913",
};

const themeScript = `(function(){try{var t=localStorage.getItem('oncoquiz:theme');var d=t?t==='dark':true;document.documentElement.classList.toggle('dark',d)}catch(e){document.documentElement.classList.add('dark')}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Background />
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
