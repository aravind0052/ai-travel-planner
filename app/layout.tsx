import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "WanderAI — Every Journey, Thoughtfully Mapped",
  description:
    "Editorial travel planning powered by AI. Discover curated itineraries, interactive OpenStreetMap routes, and a context-aware travel companion.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${playfairDisplay.variable} ${plusJakartaSans.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full bg-[#FAF9F6] text-[#1A1A1A] font-sans selection:bg-[#0F4C3A]/15 selection:text-[#0F4C3A]">
        {children}
      </body>
    </html>
  );
}
