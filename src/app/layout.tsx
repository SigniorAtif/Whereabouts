import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { CATCH_INSTALL_PROMPT, ServiceWorker } from "@/components/app/Install";
import { AppProvider } from "@/lib/store/context";
import "./globals.css";

const sans = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Whereabouts",
  description: "Your friends' KIIT timetables in one place: who's free, who's in class, and which room on Campus 25.",
  applicationName: "Whereabouts",
  appleWebApp: { capable: true, title: "Whereabouts", statusBarStyle: "default" },
  // Search Console ownership, needed for Google to verify the sign-in branding.
  verification: { google: "TfNpZCFrHL2iGG7CuLmKL8VTtUn7iUuPNDN5G3ghUD0" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f5f2" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1411" },
  ],
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} antialiased`}>
      <body className="min-h-dvh">
        <script dangerouslySetInnerHTML={{ __html: CATCH_INSTALL_PROMPT }} />
        <ServiceWorker />
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
