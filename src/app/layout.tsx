import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PhD4Moz — Co-Mentor Digital",
  description: "Agente autónomo de IA para mentoria, gamificação e suporte ao doutoramento em Moçambique. Alinhado com ORPHEUS e a estratégia PhD4Moz.",
  keywords: ["PhD4Moz", "mentoria", "doutoramento", "Moçambique", "IA", "gamificação"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className={inter.className}>
        {children}
      </body>
    </html>
  );
}
