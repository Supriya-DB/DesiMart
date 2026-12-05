
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import CartProvider from "@/components/CartProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});



export const metadata: Metadata = {
  title: "DesiMart | Online Shopping",
  description: "Your one-stop online shopping destination.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} h-full antialiased`}
    >
    <body className="min-h-screen bg-[#F8F7F2] text-[#25352D]">
  <CartProvider>
    <Navbar />
    {children}
  </CartProvider>
</body>
    </html>
  );
}
