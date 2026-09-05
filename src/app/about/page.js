import AboutBio from '@/components/AboutBio';
import Bookshelf from '@/components/Bookshelf';
import '../globals.css';
import './page.css';

export const metadata = {
  title: "About Me | Rohan Ghalib",
  description: "Learn more about Rohan Ghalib - a passionate developer and designer crafting unique digital experiences.",
};

export default function About() {
  return (
    <div className="about-container">
      {/* ── Biography & Connect Grid ───────────────────────────── */}
      <AboutBio />

      {/* ── THE BOOKSHELF: Only on dedicated /about page ──────── */}
      <div className="about-bookshelf-container">
        <Bookshelf isCompact={true} showViewAll={true} />
      </div>
    </div>
  );
}
