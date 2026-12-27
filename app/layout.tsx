import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk, Shrikhand } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const shrikhand = Shrikhand({ weight: "400", subsets: ["latin"], variable: "--font-shrikhand" });
const familjen = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-familjen" });

export const metadata: Metadata = {
  title: "Mind the Ears, barber shop (demo)",
  description: "Try a cut and a beard on, see the price and book a time that fits. A demo with a made-up shop.",
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#74c0f4" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${shrikhand.variable} ${familjen.variable}`}>
      <body>{children}</body>
    </html>
  );
}
