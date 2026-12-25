import { IBM_Plex_Mono, Libre_Franklin, Source_Serif_4 } from "next/font/google";

export const franklin = Libre_Franklin({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  variable: "--font-franklin",
  display: "swap",
});

export const serif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["italic"],
  variable: "--font-source-serif",
  display: "swap",
});

export const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-plex-mono",
  display: "swap",
});
