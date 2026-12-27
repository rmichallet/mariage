import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Raïssa & Romain — 21 août 2027",
  description:
    "Notre plus beau voyage commence avec vous. Retrouvez le programme et répondez à notre invitation de mariage.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
