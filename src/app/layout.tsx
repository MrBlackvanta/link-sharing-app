import { PageKeeper, Signature, Toast } from "@/components/layout";
import { PageTracker } from "@/components/motion";
import { SITE_URL } from "@/data";
import { openGraphBase, PREPAINT_SCRIPT, twitterBase } from "@/lib";
import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  openGraph: openGraphBase,
  twitter: twitterBase,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAFAFA",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSans.variable} antialiased`}
      suppressHydrationWarning
    >
      <body className="relative flex min-h-dvh flex-col">
        <script dangerouslySetInnerHTML={{ __html: PREPAINT_SCRIPT }} />
        <PageKeeper />
        {children}
        <PageTracker />
        <Signature />
        <Toast />
      </body>
    </html>
  );
}
