import { Great_Vibes } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import UrduAutoDetector from "@/components/UrduAutoDetector";
import HeaderAccent from "@/components/HeaderAccent";

const greatVibes = Great_Vibes({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-great-vibes',
});

export const metadata = {
  title: "Rohan Ghalib | Portfolio",
  description: "Personal portfolio of Rohan Ghalib.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={greatVibes.variable}>
      <body>
        <UrduAutoDetector />
        <HeaderAccent />
        <Navigation />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
