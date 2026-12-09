import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NebiralBot",
  description: "Nebiral Assistant For You",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}