import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "PreLoved Tel-U", template: "%s · PreLoved Tel-U" },
  description: "Jual beli barang preloved antar mahasiswa Telkom University",
  appleWebApp: { capable: true, title: "PreLoved", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#b5121b", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${geistSans.variable} h-full bg-background antialiased`}>
      <body className="min-h-full flex flex-col bg-muted/30">
        {children}
        <Toaster richColors theme="light" position="top-center" />
      </body>
    </html>
  );
}
