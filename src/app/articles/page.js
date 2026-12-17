'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { getArticles, parsePublishedDate } from '@/lib/api';
import { mockArticles, secretArticle } from '@/lib/mockData';
import ArticleMediaGrid from '@/components/ArticleMediaGrid';
import './page.css';

const PILL_ORDER = ['Notes', 'Tech', 'Lines'];

const LINES_KEYWORDS = [
  'poem',
  'poetry',
  'literature',
  'ghazal',
  'nazm',
  'verse',
  'shayari',
  'fiction',
  'prose',
  'lines',
];

const TECH_KEYWORDS = [
  'tech',
  'network',
  'server',
  'engineering',
  'code',
  'systems',
];

function hasUrduScript(text) {
  return /[\u0600-\u06FF]/.test(text || '');
}

function getPillCategory(article) {
  const rawType = (article.type || article.category || article.section || '')
    .toString()
    .toLowerCase()
    .trim();
  const tags = Array.isArray(article.tags)
    ? article.tags.map((t) => String(t).toLowerCase().trim())
    : [];

  const isTech =
    TECH_KEYWORDS.some((kw) => rawType.includes(kw)) ||
    tags.some((tag) => TECH_KEYWORDS.some((kw) => tag.includes(kw)));

  const isLines =
    LINES_KEYWORDS.some((kw) => rawType.includes(kw)) ||
    tags.some((tag) => LINES_KEYWORDS.some((kw) => tag.includes(kw))) ||
    (!isTech &&
      (article.rtl === true ||
        hasUrduScript(article.title) ||
        hasUrduScript(article.description)));

  if (isLines) return 'Lines';
  if (isTech) return 'Tech';
  return 'Notes';
}

function estimateReadTime(article) {
  if (article.reading_time) return article.reading_time;
  const source =
    article.content_markdown || article.content || article.description || '';
  const plain = String(source)
    .replace(/<[^>]*>/g, ' ')
    .replace(/[#*_`~>\[\]()!-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const wordCount = plain ? plain.split(' ').length : 0;
  const mins = Math.max(1, Math.ceil(wordCount / 200));
  return `${mins} min`;
}

function extractBodySnippet(article, maxChars = 320) {
  const raw = article.content_markdown || article.content || '';
  if (!raw) return '';

  const plain = String(raw)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[#*_`~>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!plain) return '';
  const desc = (article.description || '').trim();
  if (desc && plain === desc) return '';

  if (plain.length <= maxChars) return plain;
  const sliced = plain.slice(0, maxChars);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > maxChars * 0.6 ? sliced.slice(0, lastSpace) : sliced).trim();
}

function formatFeedDate(raw) {
  return parsePublishedDate(raw).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlightText(text, query) {
  const safeText = text || '';
  const trimmed = query.trim();
  if (!trimmed) return safeText;
  const escaped = escapeRegExp(trimmed);
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = safeText.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark key={i} className="highlight">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  );
}

export default function Articles() {
  const [articles, setArticles] = useState([]);
  const [activePill, setActivePill] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [secretArticleData, setSecretArticleData] = useState({
    title: '',
    content: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [columnCount, setColumnCount] = useState(3);

  const searchInputRef = useRef(null);

  useEffect(() => {
    const updateColumns = () => {
      const w = window.innerWidth;
      setColumnCount(w <= 600 ? 1 : w <= 920 ? 2 : 3);
    };
    updateColumns();
    window.addEventListener('resize', updateColumns);
    return () => window.removeEventListener('resize', updateColumns);
  }, []);

  useEffect(() => {
    const fetchArticles = async () => {
      setIsLoading(true);
      try {
        const data = await getArticles();
        const source =
          Array.isArray(data) && data.length > 0
            ? data.filter((a) => !a.is_locked)
            : mockArticles;
        const sorted = [...source].sort(
          (a, b) =>
            parsePublishedDate(b.published_at).getTime() -
            parsePublishedDate(a.published_at).getTime()
        );
        setArticles(sorted);
        setSecretArticleData(secretArticle);
      } catch (err) {
        console.error('Error loading articles:', err);
        const sortedMock = [...mockArticles].sort(
          (a, b) =>
            parsePublishedDate(b.published_at).getTime() -
            parsePublishedDate(a.published_at).getTime()
        );
        setArticles(sortedMock);
        setSecretArticleData(secretArticle);
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticles();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const target = e.target;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (e.key === '/' && !isTyping) {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (e.key === 'Escape' && document.activeElement === searchInputRef.current) {
        setSearchQuery('');
        searchInputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const categorizedArticles = useMemo(
    () =>
      articles.map((article) => ({
        article,
        category: getPillCategory(article),
      })),
    [articles]
  );

  const visiblePills = useMemo(() => {
    const nonEmpty = PILL_ORDER.filter((cat) =>
      categorizedArticles.some((item) => item.category === cat)
    );
    return nonEmpty.length >= 2 ? ['All', ...nonEmpty] : ['All'];
  }, [categorizedArticles]);

  const showSecret = searchQuery.trim().toLowerCase() === 'rohanlovessaliha';

  const filteredItems = useMemo(() => {
    if (showSecret) return [];
    const query = searchQuery.trim().toLowerCase();

    return categorizedArticles.filter(({ article, category }) => {
      if (activePill !== 'All' && category !== activePill) return false;
      if (!query) return true;
      const titleMatch = (article.title || '').toLowerCase().includes(query);
      const descMatch = (article.description || '')
        .toLowerCase()
        .includes(query);
      return titleMatch || descMatch;
    });
  }, [categorizedArticles, activePill, searchQuery, showSecret]);

  return (
    <div className="articles-container">
      <div className="articles-shell">
        <header className="articles-header">
          <h1 className="articles-title">
            written <span className="italic-accent">thoughts</span>
          </h1>

          <div className="articles-toolbar">
            <div className="pill-strip" role="tablist" aria-label="Filter writings">
              {visiblePills.map((pill) => (
                <button
                  key={pill}
                  type="button"
                  role="tab"
                  aria-selected={activePill === pill}
                  className={`filter-pill ${activePill === pill ? 'is-active' : ''}`}
                  onClick={() => setActivePill(pill)}
                >
                  {pill}
                </button>
              ))}
            </div>

            <div className="toolbar-search">
              <svg
                className="toolbar-search-icon"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="toolbar-search-input"
                aria-label="Search writings"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="toolbar-search-clear"
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        </header>

        <section className="articles-masonry-section">
          {showSecret ? (
            <div className="secret-card-container">
              <div className="secret-card">
                <span className="secret-heart">❤️</span>
                <h2>{secretArticleData.title}</h2>
                <div
                  className="secret-content"
                  dangerouslySetInnerHTML={{ __html: secretArticleData.content }}
                />
                <span className="secret-heart">❤️</span>
              </div>
            </div>
          ) : isLoading ? (
            <div className="articles-loader-container">
              <div className="articles-loader" aria-label="Loading writings">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
              </div>
            </div>
          ) : filteredItems.length > 0 ? (
            <div
              className="articles-masonry"
              style={{ '--masonry-cols': columnCount }}
            >
              {Array.from({ length: columnCount }, (_, colIdx) => {
                const colItems = filteredItems.filter(
                  (_, itemIdx) => itemIdx % columnCount === colIdx
                );
                return (
                  <div key={colIdx} className="masonry-column">
                    {colItems.map(({ article }) => {
                      const titleIsUrdu = hasUrduScript(article.title);
                      const descIsUrdu = hasUrduScript(article.description);
                      const snippet = extractBodySnippet(article);
                      const snippetIsUrdu = hasUrduScript(snippet);

                      return (
                        <Link
                          key={article.id}
                          id={article.id}
                          href={`/articles/${article.id}`}
                          className="feed-card"
                        >
                          <h2
                            className={`feed-card-title ${
                              titleIsUrdu ? 'nastaliq rtl' : ''
                            }`}
                          >
                            {highlightText(article.title, searchQuery)}
                          </h2>

                          {article.description && (
                            <p
                              className={`feed-card-excerpt ${
                                descIsUrdu ? 'nastaliq rtl' : ''
                              }`}
                            >
                              {highlightText(article.description, searchQuery)}
                            </p>
                          )}

                          <ArticleMediaGrid
                            article={article}
                            variant="card"
                            alt={article.title}
                          />

                          {snippet && (
                            <p
                              className={`feed-card-teaser ${
                                snippetIsUrdu ? 'nastaliq rtl' : ''
                              }`}
                            >
                              {snippet}
                            </p>
                          )}

                          <div className="feed-card-meta">
                            <time
                              dateTime={parsePublishedDate(
                                article.published_at
                              ).toISOString()}
                            >
                              {formatFeedDate(article.published_at)}
                            </time>
                            <span aria-hidden="true">·</span>
                            <span>{estimateReadTime(article)}</span>
                          </div>

                          <div className="feed-card-reveal" aria-hidden="true">
                            <div className="feed-card-reveal-inner">
                              <span className="feed-card-open-btn">
                                Continue reading{' '}
                                <span className="feed-card-open-arrow">→</span>
                              </span>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="no-results">
              <p>
                {searchQuery.trim()
                  ? `Nothing matching "${searchQuery.trim()}"`
                  : 'Nothing here yet.'}
              </p>
              {(searchQuery.trim() || activePill !== 'All') && (
                <button
                  type="button"
                  className="no-results-reset"
                  onClick={() => {
                    setSearchQuery('');
                    setActivePill('All');
                  }}
                >
                  Show all
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
