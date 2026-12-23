
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Grandway | Admin Spend Dashboard",
  description: "Travel spending and financial analytics dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
