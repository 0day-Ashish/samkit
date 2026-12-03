import type { Metadata, Viewport } from "next";
import { Albert_Sans } from "next/font/google";
import "./globals.css";

// Closest free match to the reference typeface (TT Norms Pro). If you license
// TT Norms Pro, load it with next/font/local and point --font-main at it.
const main = Albert_Sans({
  variable: "--font-main",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = {
  title: "Twintyre Carbonloop — Giving tyres a new life",
  description:
    "Twintyre Carbonloop Private Limited is a tyre recycling manufacturing company in Halol, India, producing rubber powder, crumb rubber and rubber granules.",
};

export const viewport: Viewport = {
  themeColor: "#070b20",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={main.variable} data-header="light" data-logo="light">
      <body>{children}</body>
    </html>
  );
}
