import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { AuthGuard } from "@/components/AuthGuard";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "HackArena — O'zbekistondagi eng yaxshi kiberxavfsizlik musobaqasi",
    template: "%s | HackArena",
  },
  description: "Kiberxavfsizlik va penetration testing bo'yicha professional musobaqa. Real amaliyot orttiring, g'olib bo'ling.",
  keywords: ["hackathon", "cybersecurity", "kiberxavfsizlik", "penetration testing", "CTF", "O'zbekiston", "UZ HACK"],
  authors: [{ name: "UZ HACK Project" }],
  creator: "UZ HACK Project",
  openGraph: {
    type: "website",
    locale: "uz_UZ",
    url: "https://hackarena.uz",
    siteName: "HackArena",
    title: "HackArena — O'zbekistondagi eng yaxshi kiberxavfsizlik musobaqasi",
    description: "Kiberxavfsizlik va penetration testing bo'yicha professional musobaqa.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "HackArena",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "HackArena",
    description: "Kiberxavfsizlik musobaqasi",
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/icon.png",
  },
  metadataBase: new URL("https://hackarena.uz"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uz" className={`${inter.variable} antialiased`}>
      <body className="font-sans min-h-screen flex flex-col bg-black text-white selection:bg-orange/20">
        <AppProvider>
          <AuthGuard>
            {children}
          </AuthGuard>
        </AppProvider>
      </body>
    </html>
  );
}
