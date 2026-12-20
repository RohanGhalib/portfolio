import Link from 'next/link';
import Bookshelf from '@/components/Bookshelf';
import { getBooks } from '@/lib/api';
import './page.css';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: "The Library | Rohan Ghalib",
  description: "A personal bookshelf and archive of books on software craft, typography, Urdu literature, and design philosophy.",
};

export default async function LibraryPage() {
  let books = [];
  try {
    books = await getBooks();
  } catch (e) {
    console.error('Library SSR books fetch failed:', e);
  }

  return (
    <div className="library-page-container">
      <div className="library-content-section">
        {/* Page Header — Single large heading */}
        <header className="library-header">
          <Link href="/about" className="library-back-link">
            ← Back to About
          </Link>
          
          <h1 className="library-title">
            the <span className="italic-accent">library</span>
          </h1>
          <p className="library-intro">
            Top picks out of everything I&apos;ve read.
          </p>
        </header>

        {/* The Bookshelf Component (Full View, No Duplicate Header) */}
        <Bookshelf 
          isCompact={false} 
          showViewAll={false} 
          showHeader={false}
          initialBooks={books}
        />
      </div>
    </div>
  );
}
