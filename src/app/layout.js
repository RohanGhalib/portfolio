import { Great_Vibes } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import UrduAutoDetector from "@/components/UrduAutoDetector";
import HeaderAccent from "@/components/HeaderAccent";
import CursorAura from "@/components/CursorAura";
import RevealObserver from "@/components/RevealObserver";

const greatVibes = Great_Vibes({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-great-vibes',
});

export const metadata = {
  title: "Rohan Ghalib | Portfolio",
  description: "Personal portfolio of Rohan Ghalib.",
  icons: {
    icon: [
      { url: '/icon.png', type: 'image/png' },
      { url: '/favicon.ico' },
    ],
    apple: [
      { url: '/apple-icon.png' },
    ],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={greatVibes.variable}>
      <body>
        <UrduAutoDetector />
        <CursorAura />
        <RevealObserver />
        <HeaderAccent />
        <Navigation />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
