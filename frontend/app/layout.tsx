import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CommerceFlow - Nền tảng nội thất & Decor tối giản",
  description: "Trải nghiệm mua sắm nội thất Bắc Âu & phong cách sống tối giản",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className="h-full antialiased font-sans">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
