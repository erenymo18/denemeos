import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ShellLayout } from "@/components/shell/ShellLayout";
import { ImpeccableLiveProvider } from "@/components/impeccable/ImpeccableLiveProvider";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AIOS — The Box",
  description: "AI OS prototype shell — Step 1",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${jetbrains.variable}`}>
        <ShellLayout>{children}</ShellLayout>
        <ImpeccableLiveProvider />
      </body>
    </html>
  );
}
