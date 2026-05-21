import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { AppFrame } from "@/components/layout/app-frame";

const montserrat = Montserrat({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-montserrat",
});

export const metadata: Metadata = {
  title: "BN STORE",
  description: "DREAMERS ONLY",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${montserrat.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans bg-white text-black">
        <AppFrame>{children}</AppFrame>
      </body>
    </html>
  );
}
