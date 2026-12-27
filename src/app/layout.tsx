import type { Metadata } from "next";
import {
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  IBM_Plex_Sans_Condensed,
} from "next/font/google";
import "./globals.css";
import AnalyticsTrigger from "@/components/analytics-trigger";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import { SITE_URL } from "@/constants/site";
import { THEME_INIT_SCRIPT } from "@/lib/theme";

const display = IBM_Plex_Sans_Condensed({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "700"],
  variable: "--font-display",
  display: "swap",
});
const sans = IBM_Plex_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});
const mono = IBM_Plex_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Hung Nguyen · Lead Software Engineer",
    template: "%s · Hung Nguyen",
  },
  description:
    "Hung Nguyen builds web, mobile and AI products end to end. Lead Software Engineer at Venera AI.",
  openGraph: { type: "website", siteName: "Hung Nguyen" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script>{THEME_INIT_SCRIPT}</script>
      </head>
      <body className="relative antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-bp-btn focus:px-3 focus:py-2 focus:text-bp-btn-fg"
        >
          Skip to content
        </a>
        <AnalyticsTrigger />
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
