import AboutBio from '@/components/AboutBio';
import Bookshelf from '@/components/Bookshelf';
import ContributionsHeatmap from '@/components/ContributionsHeatmap';
import { getBooks } from '@/lib/api';
import '../globals.css';
import './page.css';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: "About Me | Rohan Ghalib",
  description: "Learn more about Rohan Ghalib - a passionate developer and designer crafting unique digital experiences.",
};

export default async function About() {
  let books = [];
  try {
    books = await getBooks();
  } catch (e) {
    console.error('About SSR books fetch failed:', e);
  }

  return (
    <div className="about-container">
      {/* ── Biography & Connect Grid ───────────────────────────── */}
      <AboutBio />

      {/* ── GitHub Contributions Heatmap ───────────────────────── */}
      <ContributionsHeatmap />

      {/* ── THE BOOKSHELF: Only on dedicated /about page ──────── */}
      <div className="about-bookshelf-container">
        <Bookshelf isCompact={true} showViewAll={true} initialBooks={books} />
      </div>
    </div>
  );
}
