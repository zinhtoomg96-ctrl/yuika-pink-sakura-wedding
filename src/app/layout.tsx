import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Great_Vibes,
  Noto_Sans_Myanmar,
  Noto_Serif_JP,
  Padauk,
  Playfair_Display,
} from "next/font/google";
import { weddingConfig } from "@/config/weddingConfig";
import "./globals.css";

const garamond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-garamond-family",
});

const script = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script-family",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-playfair-family",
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
  title: weddingConfig.brand.metadataTitle,
  description: weddingConfig.brand.metadataDescription,
  openGraph: {
    title: weddingConfig.brand.metadataTitle,
    description: weddingConfig.brand.metadataDescription,
    type: "website",
    images: ["/og-opening.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: weddingConfig.brand.metadataTitle,
    description: weddingConfig.brand.metadataDescription,
    images: ["/og-opening.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="my"
      className={`${garamond.variable} ${script.variable} ${playfair.variable} ${notoMyanmar.variable} ${padauk.variable} ${mincho.variable} min-h-[100dvh] antialiased`}
    >
      <body className="min-h-[100dvh] bg-[#FBF3F4]">{children}</body>
    </html>
  );
}
