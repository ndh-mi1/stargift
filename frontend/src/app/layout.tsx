import type { Metadata } from "next";
import { Libre_Baskerville, Cinzel, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

const libre = Libre_Baskerville({ 
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-libre",
});

const cinzel = Cinzel({ 
  subsets: ["latin"],
  variable: "--font-cinzel",
});

const cormorant = Cormorant_Garamond({ 
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://stargift-registry.vercel.app'),
  title: {
    default: "STARGIFT — Name a Star in the Universe",
    template: "%s | STARGIFT",
  },
  description: "A luxury symbolic star naming service. Claim a real star from the Hipparcos catalog and receive a stunning digital certificate — the perfect timeless gift.",
  keywords: ["name a star", "star naming gift", "star certificate", "astronomy gift", "unique gift", "stargift"],
  authors: [{ name: "Nguyen Dinh Huy MI1" }],
  creator: "Nguyen Dinh Huy MI1",
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "STARGIFT",
    title: "STARGIFT — Name a Star in the Universe",
    description: "Claim a real star from the Hipparcos catalog. A timeless luxury gift with a stunning digital certificate.",
    images: [
      {
        url: "/images/premium-cert.jpg",
        width: 1200,
        height: 800,
        alt: "STARGIFT — Name a Star in the Universe",
      }
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "STARGIFT — Name a Star in the Universe",
    description: "Claim a real star from the Hipparcos catalog. A timeless luxury gift.",
    images: ["/images/premium-cert.jpg"],
  },
};

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ClickSpark from "@/components/ClickSpark";
import CursorTrail from "@/components/effects/CursorTrail";
import AmbientAudio from "@/components/AmbientAudio";
import Analytics from "@/components/Analytics";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${libre.variable} ${cinzel.variable} ${cormorant.variable} overflow-x-hidden`}>
      <body className="font-body bg-space-950 text-white antialiased flex flex-col min-h-screen overflow-x-hidden">
        <Analytics />
        <AuthProvider>
          <ClickSpark
            sparkColor='#fff'
            sparkSize={12}
            sparkRadius={20}
            sparkCount={10}
            duration={500}
          >
            <Navbar />
            <main className="flex-grow">
              {children}
            </main>
            <Footer />
            <CursorTrail />
            <AmbientAudio />
          </ClickSpark>
        </AuthProvider>
      </body>
    </html>
  );
}

