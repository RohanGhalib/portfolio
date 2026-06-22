import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { mockArticles } from '@/lib/mockData';
import ArticleSpotifyPlayer from '@/components/ArticleSpotifyPlayer';
import { marked } from 'marked';
import './page.css';

export async function generateStaticParams() {
  const { data: dbArticles } = await supabase
    .from('articles')
    .select('id');
  
  const articles = (dbArticles && dbArticles.length > 0) ? dbArticles : mockArticles;
  return articles.map((article) => ({
    id: article.id,
  }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const { data: article } = await supabase
    .from('articles')
    .select('title, description')
    .eq('id', id)
    .maybeSingle();
  
  const activeArticle = article || mockArticles.find((a) => a.id === id);
  
  if (!activeArticle) {
    return {
      title: "Article Not Found",
    };
  }

  return {
    title: `${activeArticle.title} | Rohan Ghalib`,
    description: activeArticle.description,
  };
}

export default async function ArticleReader({ params }) {
  const { id } = await params;
  const { data: article } = await supabase
    .from('articles')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  const activeArticle = article || mockArticles.find((a) => a.id === id);

  if (!activeArticle) {
    notFound();
  }

  // Parse markdown to HTML on the server
  const parsedContent = await marked.parse(activeArticle.content || '');

  return (
    <article className="article-reader-container">
      <header className="article-header">
        <div className="article-header-content">
          <Link href="/articles" className="back-link">← back to articles</Link>
          
          <div className="article-meta">
            <span className="article-date">
              {new Date(activeArticle.published_at).toLocaleDateString('en-US', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </span>
            <span className="separator">•</span>
            <span className="article-category">Essay</span>
          </div>

          <h1 className="article-title">{activeArticle.title}</h1>
          
          <p className="article-intro-text">
            {activeArticle.description}
          </p>
        </div>
      </header>

      {/* Main Editorial content */}
      <section className="article-body-section">
        <ArticleSpotifyPlayer trackId={activeArticle.spotify_track_id} />
        <div 
          className="article-content-body"
          dangerouslySetInnerHTML={{ __html: parsedContent }}
        />
      </section>

      {/* Footer / Call to action */}
      <section className="article-footer-section">
        <div className="article-footer-card">
          <h3>Thanks for reading.</h3>
          <p>
            Interested in discussing typography, engineering architecture, or brand aesthetics?
          </p>
          <a href="mailto:contact@rohanghalib.com" className="talk-btn">
            Let's Talk ↗
          </a>
        </div>
      </section>
    </article>
  );
}
