import { Inter_Tight, Instrument_Serif, JetBrains_Mono } from "next/font/google";

export const sans = Inter_Tight({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], variable: "--font-sans", display: "swap" });
export const serif = Instrument_Serif({ subsets: ["latin", "latin-ext"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
export const mono = JetBrains_Mono({ subsets: ["latin", "latin-ext"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

export const fontVars = `${sans.variable} ${serif.variable} ${mono.variable}`;
