import Link from 'next/link';
import Bookshelf from '@/components/Bookshelf';
import './page.css';

export const metadata = {
  title: "The Library | Rohan Ghalib",
  description: "A personal bookshelf and archive of books on software craft, typography, Urdu literature, and design philosophy.",
};

export default function BookshelfPage() {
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
          <p className="nastaliq library-nastaliq-sub">
            کتب خانہ &bull; فکر، فلسفہ، اور فنِ تعمیر
          </p>

          <p className="library-intro">
            A quiet index of books that have anchored my perspectives on software architecture, interface craftsmanship, poetry, and thought.
          </p>
        </header>

        {/* The Bookshelf Component (Full View, No Duplicate Header) */}
        <Bookshelf 
          isCompact={false} 
          showViewAll={false} 
          showHeader={false}
        />
      </div>
    </div>
  );
}
