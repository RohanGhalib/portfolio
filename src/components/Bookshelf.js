'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { booksData } from '@/lib/booksData';
import { fetchBooksAndConfig, DEFAULT_BOOKSHELF_CONFIG } from '@/lib/booksService';
import './Bookshelf.css';

export default function Bookshelf({ 
  isCompact = true, 
  showViewAll = true, 
  showHeader = true,
  title = "the reading room"
}) {
  const [allBooks, setAllBooks] = useState(booksData);
  const [config, setConfig] = useState(DEFAULT_BOOKSHELF_CONFIG);
  const [hoveredBookId, setHoveredBookId] = useState(null);
  const [lockedBookId, setLockedBookId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('__primary__');

  // Fetch live books & config from Supabase
  useEffect(() => {
    let isMounted = true;
    fetchBooksAndConfig().then(({ books: fetchedBooks, config: fetchedConfig }) => {
      if (isMounted) {
        if (fetchedBooks && fetchedBooks.length > 0) {
          setAllBooks(fetchedBooks);
        }
        if (fetchedConfig) {
          setConfig(fetchedConfig);
        }
      }
    }).catch(err => {
      console.error('Bookshelf fetch error:', err);
    });
    return () => { isMounted = false; };
  }, []);

  // Filter books according to category or primary/top setting
  const isPrimarySelected = selectedCategory === '__primary__';
  const filteredBooks = isPrimarySelected
    ? (config.primaryFilterBehavior === 'all' 
        ? allBooks 
        : allBooks.filter(b => b.spotlight))
    : allBooks.filter(b => b.category === selectedCategory);

  // In compact mode (/about), show curated top books
  const displayBooks = isCompact
    ? (allBooks.filter(b => b.spotlight).length > 0
        ? allBooks.filter(b => b.spotlight).slice(0, 10)
        : allBooks.slice(0, 10))
    : (filteredBooks.length > 0 ? filteredBooks : allBooks);

  // Active book is either locked by click, or currently hovered
  const activeBookId = lockedBookId || hoveredBookId;
  const activeBook = activeBookId ? allBooks.find(b => b.id === activeBookId) : null;
  const activeIndex = activeBook ? displayBooks.findIndex(b => b.id === activeBook.id) : -1;

  const handleBookClick = (bookId) => {
    if (lockedBookId === bookId) {
      setLockedBookId(null);
    } else {
      setLockedBookId(bookId);
      setHoveredBookId(bookId);
    }
  };

  const handleChamberMouseLeave = () => {
    // If not locked by click, clear hovered selection
    if (!lockedBookId) {
      setHoveredBookId(null);
    }
  };

  return (
    <div className="bookshelf-wrapper reveal-on-scroll">
      {/* Bookshelf Section Header (Only rendered when showHeader is true) */}
      {showHeader && (
        <div className="bookshelf-header">
          <h2 className="bookshelf-title">
            {title.split(' ')[0]} <span className="bookshelf-title-italic">{title.split(' ').slice(1).join(' ')}</span>
          </h2>

          {showViewAll && (
            <Link href="/library" className="bookshelf-link-btn">
              <span>View Full Library</span>
              <span>↗</span>
            </Link>
          )}
        </div>
      )}

      {/* Category Filter Bar (Visible in full mode on standalone library page) */}
      {!isCompact && (
        <div className="library-filter-bar reveal-on-scroll">
          {/* Primary / Top Filter Button */}
          <button
            key="__primary__"
            className={`library-filter-btn ${selectedCategory === '__primary__' ? 'active' : ''}`}
            onClick={() => {
              setSelectedCategory('__primary__');
              setHoveredBookId(null);
              setLockedBookId(null);
            }}
          >
            {config.primaryFilterLabel || 'Top'}
          </button>

          {/* Dynamic Category Filter Buttons */}
          {(config.categories || []).map((cat) => (
            <button
              key={cat}
              className={`library-filter-btn ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => {
                setSelectedCategory(cat);
                setHoveredBookId(null);
                setLockedBookId(null);
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Physical Shelf Chamber */}
      <div 
        className="shelf-chamber" 
        onMouseLeave={handleChamberMouseLeave}
      >
        <div className="shelf-viewport-scaler">
          <div className={`shelf-stage ${isCompact ? 'stage-compact' : 'stage-full'}`}>
            {/* Unified Standing 3D Bookshelf Row */}
            <div className="spine-shelf-stack">
              {displayBooks.map((book, index) => {
                const isActive = book.id === activeBookId;
                const isLocked = book.id === lockedBookId;
                const isPushedRight = activeIndex !== -1 && index > activeIndex;

                return (
                  <div
                    key={book.id}
                    className={`book-spine-item ${isActive ? 'is-active-pulled' : ''} ${isLocked ? 'is-locked' : ''} ${isPushedRight ? 'is-leaning-aside' : ''}`}
                    style={{
                      '--spine-bg': book.accentBg || book.spineColor,
                      '--spine-color': book.spineTextColor || '#EDEBDD',
                      '--spine-width': book.spineWidth || '38px',
                      '--stack-index': index
                    }}
                    onMouseEnter={() => {
                      if (!lockedBookId) {
                        setHoveredBookId(book.id);
                      }
                    }}
                    onClick={() => handleBookClick(book.id)}
                    tabIndex={0}
                    role="button"
                    aria-label={`Book ${book.title} by ${book.author}`}
                    title={`${book.title} — ${book.author}`}
                  >
                    {/* The 3D Book Object */}
                    <div className="book-3d-object">
                      {/* 1. Spine Front Face */}
                      <div className="spine-face">
                        {book.spineUrl ? (
                          <div className="spine-custom-skin">
                            <img 
                              src={book.spineUrl} 
                              alt={book.title} 
                              className="spine-skin-img" 
                            />
                            <div className="spine-skin-sheen" />
                          </div>
                        ) : (
                          <>
                            <div className="spine-headband" />
                            <div className="spine-rib" />

                            <div className="spine-text-wrapper">
                              <span className={`spine-title ${book.isUrdu ? 'urdu' : ''}`}>
                                {book.spineTitle || book.title}
                              </span>
                              <span className="spine-author">
                                {book.shortAuthor || book.author.split(' ').pop()}
                              </span>
                            </div>

                            <div className="spine-rib" />
                            <div className="spine-headband" />
                          </>
                        )}
                      </div>

                      {/* 2. Side Front Cover (Clean PNG art revealed without artificial text overlays) */}
                      <div className="book-side-cover">
                        <img 
                          src={book.coverUrl} 
                          alt={book.title} 
                          className="book-side-cover-img"
                          loading="lazy"
                          onError={(e) => {
                            e.target.style.opacity = '0.3';
                          }}
                        />
                        <div className="book-side-crease-overlay" />
                        <div className="book-side-gloss" />
                      </div>

                      {/* 3. Top Head of Book (Realistic paper pages edge) */}
                      <div className="book-top-pages" />
                    </div>

                    {/* Ground Cast Shadow */}
                    <div className="spine-floor-shadow" />
                  </div>
                );
              })}
            </div>

            {/* Realistic 3D Mahogany Wood Shelf Plank & Seamless Contact Shadow */}
            <div className="wood-shelf-plank" />
            <div className="wood-shelf-shadow" />
          </div>
        </div>
      </div>

      {/* Interactive Detail Drawer (Appears when hovering a book, blank/hidden when hovering elsewhere) */}
      <div className={`book-detail-drawer ${activeBook ? 'is-active' : 'is-blank'}`}>
        {activeBook && (
          <>
            <div className="book-detail-glow" />
            
            <div className="detail-content-grid">
              {/* Left: Book Cover Miniature */}
              <div className="detail-cover-wrapper">
                <div className="detail-cover-box">
                  <img
                    src={activeBook.coverUrl}
                    alt={activeBook.title}
                    className="detail-cover-img"
                  />
                  <div className="book-spine-crease" />
                </div>
              </div>

              {/* Right: Book Details, Rating & Personal Reflection */}
              <div className="detail-info-block">
                <div className="detail-meta-row">
                  <span className="detail-status-pill">{activeBook.status}</span>
                  <span className="detail-year-tag">{activeBook.year}</span>
                  <div className="detail-stars" aria-label={`${activeBook.rating} out of 5 stars`}>
                    {'★'.repeat(activeBook.rating)}{'☆'.repeat(Math.max(0, 5 - activeBook.rating))}
                  </div>
                </div>

                <h3 className={`detail-book-title ${activeBook.isUrdu ? 'nastaliq' : ''}`}>
                  {activeBook.title}
                </h3>
                
                <p className="detail-book-author">
                  by {activeBook.author} &bull; <span style={{ opacity: 0.6 }}>{activeBook.category}</span>
                </p>

                {/* Excerpt / Quote */}
                <blockquote className={`detail-quote-box ${activeBook.isUrdu ? 'urdu' : ''}`}>
                  &ldquo;{activeBook.quote}&rdquo;
                </blockquote>

                {/* Personal Reflection */}
                <div className="detail-notes-section">
                  <div className="detail-notes-label">Rohan&apos;s Reflection</div>
                  <p className="detail-notes-text">
                    {activeBook.notes}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
