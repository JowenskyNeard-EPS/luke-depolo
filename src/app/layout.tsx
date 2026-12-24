import type { Metadata } from "next";
import localFont from "next/font/local";
import "../styles/tokens.css";
import "./globals.css";

// Fontshare fonts. Their license allows use on the site but not sharing the files.
// Remove src/app/fonts/ from the repo before it ever becomes public.
const tanker = localFont({
  src: "./fonts/Tanker-Regular.woff2",
  weight: "400",
  display: "swap",
  variable: "--font-tanker",
});

const switzer = localFont({
  src: "./fonts/Switzer-Variable.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-switzer",
});

export const metadata: Metadata = {
  title: "Luke DePolo",
  description: "Oil paintings and charcoal drawings by Luke DePolo.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${tanker.variable} ${switzer.variable}`}>
      <body>{children}</body>
    </html>
  );
}
