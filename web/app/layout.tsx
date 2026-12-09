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
  title: "SnapCard — 30 秒定制精致节日与宠物贺卡（￥3.9 / ￥9.9 一次买断）",
  description:
    "上传照片，30 秒定制高质感节日与宠物贺卡及自由记忆画布。无任何隐藏订阅，支持微信/支付宝扫码解锁 300 DPI 高清下载。",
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
