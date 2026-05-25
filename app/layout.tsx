import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Halal Invest Ed",
  description: "Learn to invest the halal way — a 5-lesson Islamic finance curriculum for young people.",
  openGraph: {
    title: "Halal Invest Ed — Learn to invest the halal way",
    description:
      "A free Islamic finance curriculum for young people aged 12 and up. Five lessons, interactive quizzes, and a halal stock screening simulator.",
    type: "website",
    siteName: "Halal Invest Ed",
  },
  twitter: {
    card: "summary",
    title: "Halal Invest Ed — Learn to invest the halal way",
    description:
      "A free Islamic finance curriculum for young people aged 12 and up. Five lessons, quizzes, and a halal stock screening simulator.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0f1f3d] text-[#e8eeff]">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
