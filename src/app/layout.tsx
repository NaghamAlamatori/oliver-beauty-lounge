import type { Metadata, Viewport } from "next";
import { Cairo, Tajawal } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cairo",
  display: "swap",
});

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-tajawal",
  display: "swap",
});

export const metadata: Metadata = {
  title: "OLIVER BEAUTY LOUNGE | نظام إدارة الصالون",
  description:
    "نظام إدارة داخلي متكامل لصالون OLIVER BEAUTY LOUNGE — المواعيد، العميلات، الموظفات، الخدمات والتقارير.",
  icons: {
    icon: "/images/oliver-logo.jpg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F7F1E8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${cairo.variable} ${tajawal.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-ivory text-espresso antialiased selection:bg-champagne/60 selection:text-espresso"
      >
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
