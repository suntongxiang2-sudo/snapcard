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
  title: "帧心 — 专属记忆画布与 AI 氛围贺卡（￥3.9 / ￥9.9 一次买断）",
  description:
    "以帧存心，封存这一年。自由拼搭火漆信封、背景音乐、照片回忆、时间线与秘密彩蛋，生成 6 位微信直开超短链，或导出 300 DPI 高清节日贺卡。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-CN"
      className={`${fraunces.variable} ${plusJakarta.variable} ${dancingScript.variable} ${playfair.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF6F0] text-[#1F2421] font-sans">
        {children}
      </body>
    </html>
  );
}
