import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "your_company_name QR ID",
  description: "Company QR-based digital ID card management."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
