import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { BRAND, COMPANY } from "@/lib/config";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: `${BRAND} | WhatsApp Business API CRM`, template: `%s | ${BRAND}` },
  description: `${BRAND} by ${COMPANY}: send WhatsApp campaigns, manage contacts and templates with the official WhatsApp Cloud API.`,
  applicationName: BRAND,
  openGraph: { title: BRAND, siteName: BRAND, description: `WhatsApp Business API CRM by ${COMPANY}` },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
