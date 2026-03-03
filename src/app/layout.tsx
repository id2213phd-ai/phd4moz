import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="pt">
      <body>
        {children}
      </body>
    </html>
  );
}
