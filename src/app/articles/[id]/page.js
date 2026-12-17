import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getArticles, getArticleById, parsePublishedDate } from '@/lib/api';
import { mockArticles } from '@/lib/mockData';
import ArticleSpotifyPlayer from '@/components/ArticleSpotifyPlayer';
import ArticleFeedbackForm from '@/components/ArticleFeedbackForm';
import ArticleMediaGrid from '@/components/ArticleMediaGrid';
import ShareActions from '@/components/ShareActions';
import { marked } from 'marked';
import { sanitizeHtml } from '@/lib/sanitizeHtml';
import './page.css';

export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  try {
    const articles = await getArticles();
    if (Array.isArray(articles) && articles.length > 0) {
      return articles.map((article) => ({ id: article.id }));
    }
  } catch (err) {
    // Fallback to mockArticles
  }
  return mockArticles.map((article) => ({
    id: article.id,
  }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  let article = null;
  try {
    article = await getArticleById(id);
  } catch (err) {
    // Fallback below
  }
  
  const activeArticle = article || mockArticles.find((a) => a.id === id);
  
  if (!activeArticle) {
    return {
      title: "Article Not Found",
    };
  }

  const pageUrl = `https://rohanghalib.com/articles/${id}`;
  const imageUrl = activeArticle.cover_image || activeArticle.featured_image_url || 'https://rohanghalib.com/og-image.png';

  return {
    title: `${activeArticle.title} | Rohan Ghalib`,
    description: activeArticle.description,
    alternates: {
      canonical: pageUrl,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    other: {
      'dcterms.rightsHolder': 'Rohan Ghalib',
      'dcterms.rights': '© All rights reserved. Copyright belongs to creator Rohan Ghalib.',
      'copyright': `Copyright © ${new Date().getFullYear()} Rohan Ghalib. All rights reserved.`,
    },
    openGraph: {
      title: activeArticle.title,
      description: activeArticle.description,
      url: pageUrl,
      siteName: 'Rohan Ghalib',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: activeArticle.title,
        },
      ],
      locale: activeArticle.rtl ? 'ur_PK' : 'en_US',
      type: 'article',
      publishedTime: activeArticle.published_at,
      authors: ['Rohan Ghalib'],
    },
    twitter: {
      card: 'summary_large_image',
      title: activeArticle.title,
      description: activeArticle.description,
      images: [imageUrl],
      creator: '@rohanghalib',
    },
  };
}

export default async function ArticleReader({ params }) {
  const { id } = await params;
  let article = null;
  try {
    article = await getArticleById(id);
  } catch (err) {
    // Fallback below
  }

  const activeArticle = article || mockArticles.find((a) => a.id === id);

  if (!activeArticle) {
    notFound();
  }

  // 1. Safe Markdown to HTML parsing & sanitization pipeline
  let parsedTitle = '';
  if (activeArticle.title) {
    parsedTitle = sanitizeHtml(marked.parseInline(activeArticle.title));
  }

  let parsedDescription = '';
  if (activeArticle.description) {
    parsedDescription = sanitizeHtml(marked.parse(activeArticle.description));
  }

  let parsedContent = '';
  if (activeArticle.content_markdown) {
    const rawHtml = marked.parse(activeArticle.content_markdown);
    parsedContent = sanitizeHtml(rawHtml);
  } else {
    // Fallback support to render legacy articles containing HTML content safely
    parsedContent = sanitizeHtml(activeArticle.content || '');
  }

  const rawType = (activeArticle.type || '').trim();
  const displayType =
    rawType && !['essay', 'article'].includes(rawType.toLowerCase())
      ? rawType.charAt(0).toUpperCase() + rawType.slice(1)
      : null;

  // 2. Custom Fonts setup
  const fontSettings = activeArticle.font_settings || { type: null };
  let fontLinkBlock = null;
  let fontStyleBlock = null;
  let containerFontFamily = 'inherit';

  if (fontSettings.type === 'google' && fontSettings.googleFontUrl) {
    fontLinkBlock = <link rel="stylesheet" href={fontSettings.googleFontUrl} />;
    containerFontFamily = `'${fontSettings.googleFontFamily}', serif`;
  } else if (fontSettings.type === 'upload' && fontSettings.customFontUrl) {
    const formatStr = fontSettings.customFontFormat || 'woff2';
    fontStyleBlock = (
      <style dangerouslySetInnerHTML={{ __html: `
        @font-face {
          font-family: '${fontSettings.customFontName}';
          src: url('${fontSettings.customFontUrl}') format('${formatStr}');
          font-weight: normal;
          font-style: normal;
          font-display: swap;
        }
      `}} />
    );
    containerFontFamily = `'${fontSettings.customFontName}', sans-serif`;
  }
  const bgSettings = activeArticle.background_settings || { type: null };
  let bgStyle = {};
  let hasOverlay = false;
  let overlayOpacity = 0.3;
  if (bgSettings.type === 'color' && bgSettings.color) {
    bgStyle = { backgroundColor: bgSettings.color };
  } else if (bgSettings.type === 'gradient' && bgSettings.gradient) {
    bgStyle = { backgroundImage: bgSettings.gradient };
  } else if (bgSettings.type === 'image' && bgSettings.imageUrl) {
    let bgSize = 'cover';
    let bgRepeat = 'no-repeat';
    if (bgSettings.imageBehavior === 'contain') {
      bgSize = 'contain';
    } else if (bgSettings.imageBehavior === 'repeat') {
      bgSize = 'auto';
      bgRepeat = 'repeat';
    }
    bgStyle = {
      backgroundImage: `url(${bgSettings.imageUrl})`,
      backgroundSize: bgSize,
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
      backgroundRepeat: bgRepeat
    };
    hasOverlay = true;
    overlayOpacity = bgSettings.overlayOpacity !== undefined ? bgSettings.overlayOpacity : 0.3;
  }
  const hasCustomBg = bgSettings && bgSettings.type && bgSettings.type !== 'null';

  const publishedDate = parsePublishedDate(activeArticle.published_at);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    'headline': activeArticle.title,
    'description': activeArticle.description,
    'image': activeArticle.cover_image || activeArticle.featured_image_url || 'https://rohanghalib.com/og-image.png',
    'datePublished': publishedDate.toISOString(),
    'author': {
      '@type': 'Person',
      'name': 'Rohan Ghalib',
      'url': 'https://rohanghalib.com',
    },
    'publisher': {
      '@type': 'Person',
      'name': 'Rohan Ghalib',
      'url': 'https://rohanghalib.com',
    },
    'mainEntityOfPage': {
      '@type': 'WebPage',
      '@id': `https://rohanghalib.com/articles/${id}`,
    },
    'copyrightHolder': {
      '@type': 'Person',
      'name': 'Rohan Ghalib',
    },
    'copyrightYear': publishedDate.getFullYear(),
  };

  return (
    <article 
      className={`article-reader-container ${activeArticle.rtl ? 'rtl-layout' : ''} ${hasCustomBg ? 'has-custom-bg' : ''}`}
      style={{
        ...bgStyle,
        '--article-font-family': containerFontFamily,
        color: fontSettings.color || 'inherit'
      }}
    >
      {fontLinkBlock}
      {fontStyleBlock}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {hasOverlay && (
        <div className="article-background-overlay" style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: bgSettings.overlayColor || '#000000',
          opacity: overlayOpacity,
          pointerEvents: 'none', zIndex: 1
        }} />
      )}

      {/* Primary readable content wrapper */}
      <div className="article-inner-content-wrapper">
        <header className="article-header">
          <div className="article-header-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.5rem' }}>
              <Link href="/articles" className="back-link">← back to articles</Link>
              <ShareActions article={activeArticle} />
            </div>
            
            <div className="article-meta">
              <span className="article-date">
                {publishedDate.toLocaleDateString('en-US', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </span>
              {displayType && (
                <>
                  <span className="separator">•</span>
                  <span className="article-category">{displayType}</span>
                </>
              )}
            </div>

            <h1 className="article-title" dangerouslySetInnerHTML={{ __html: parsedTitle }} />
            
            <div className="article-intro-text" dangerouslySetInnerHTML={{ __html: parsedDescription }} />
          </div>
        </header>

        <div className="article-hero-media">
          <ArticleMediaGrid article={activeArticle} variant="hero" alt={activeArticle.title} />
        </div>

        {/* Main Editorial content */}
        <section className="article-body-section">
          <ArticleSpotifyPlayer trackId={activeArticle.spotify_track_id} audioUrl={activeArticle.audio_url} />
          <div 
            className="article-content-body"
            dangerouslySetInnerHTML={{ __html: parsedContent }}
          />
        </section>

        {/* Footer / Call to action */}
        <section className="article-footer-section">
          <ArticleFeedbackForm articleId={activeArticle.id} />

          <div className="article-copyright-notice" style={{
            marginTop: '4rem',
            paddingTop: '2rem',
            borderTop: '1px solid rgba(27, 23, 23, 0.1)',
            fontSize: '0.85rem',
            opacity: 0.6,
            lineHeight: '1.5',
            fontFamily: 'Arial, sans-serif'
          }}>
            
            <p style={{ marginTop: '0.5rem' }}>
              For permissions requests, contact the author via the feedback form above.
            </p>
          </div>
        </section>
      </div>
    </article>
  );
}
