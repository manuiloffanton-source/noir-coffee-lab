import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

// Элегантный serif с поддержкой кириллицы (variable font — без массива weight)
const cormorant = Cormorant_Garamond({
  subsets: ["latin", "cyrillic"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

// Современный чистый sans-serif для интерфейса
const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F4F0E7",
};

export const metadata: Metadata = {
  title: {
    default: "noir. — Creative Motion Laboratory",
    template: "%s · noir. Creative Lab",
  },
  description:
    "NOIR COFFEE Edition 02 — экспериментальная лаборатория из пяти независимых подходов к кинематографичным переходам при прокрутке.",
  openGraph: {
    title: "noir. — Creative Motion Laboratory",
    description:
      "Пять независимых концепций переходов при прокрутке на базе утверждённого первого экрана NOIR COFFEE Edition 02.",
    locale: "ru_RU",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      className={`${cormorant.variable} ${manrope.variable}`}
    >
      <body className="bg-ivory text-noir antialiased selection:bg-espresso selection:text-ivory">
        {children}
      </body>
    </html>
  );
}
