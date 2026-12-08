import type { Metadata } from "next";
import {
  Dancing_Script,
  Fraunces,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const dancingScript = Dancing_Script({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const playfair = Playfair_Display({
  variable: "--font-luxury",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "SnapCard — Boutique Holiday & Pet Cards in 30 Seconds ($3 / $6 Once)",
  description:
    "Turn your favorite phone photo into a frame-worthy holiday or pet card in 30 seconds. Customize front & back, download at 300 DPI for print or social share. $3 or $6 one-time, never a subscription.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${plusJakarta.variable} ${dancingScript.variable} ${playfair.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF6F0] text-[#1F2421] font-sans">
        {children}
      </body>
    </html>
  );
}
