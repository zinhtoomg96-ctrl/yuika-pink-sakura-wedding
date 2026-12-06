import type { Metadata } from "next";
import { Cormorant_Garamond, Great_Vibes, Noto_Sans_Myanmar, Noto_Serif_JP, Padauk } from "next/font/google";
import "./globals.css";

const garamond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-garamond-family",
});

const script = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script-family",
});

const padauk = Padauk({
  subsets: ["latin", "myanmar"],
  weight: ["400", "700"],
  variable: "--font-padauk-family",
});

const notoMyanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  weight: ["400", "500"],
  variable: "--font-noto-myanmar-family",
  display: "swap",
  adjustFontFallback: false,
});

const mincho = Noto_Serif_JP({
  weight: ["400", "600"],
  variable: "--font-mincho-family",
  preload: false,
});

export const metadata: Metadata = {
  title: "KO & CHIT • Blush Pink Sakura Envelope",
  description:
    "A blush pink sakura envelope wedding invitation for KO & CHIT, 3 April 2027 in Tokyo. Designed by Yuika-jp-digital invitation.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="my"
      className={`${garamond.variable} ${script.variable} ${notoMyanmar.variable} ${padauk.variable} ${mincho.variable} min-h-[100dvh] antialiased`}
    >
      <body className="min-h-[100dvh]">{children}</body>
    </html>
  );
}
