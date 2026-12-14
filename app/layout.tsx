import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "PaperGen AI | Lesson to Model Paper",
  description: "Create editable, lesson-grounded model papers and answer guides from PDFs in minutes.",
  applicationName: "PaperGen AI",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "PaperGen AI",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#24205f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}