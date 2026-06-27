'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { mockArticles, secretArticle } from '@/lib/mockData';
import './page.css';

export default function Articles() {
  const [searchQuery, setSearchQuery] = useState('');
  const [articles, setArticles] = useState([]);
  const [filteredArticles, setFilteredArticles] = useState([]);
  const [secretArticleData, setSecretArticleData] = useState({ title: '', content: '' });
  const [showSecret, setShowSecret] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch articles and secrets on load
  useEffect(() => {
    const fetchArticles = async () => {
      setIsLoading(true);
      try {
        const { data } = await supabase
          .from('articles')
          .select('*')
          .order('published_at', { ascending: false });
        
        if (data && data.length > 0) {
          setArticles(data);
          setFilteredArticles(data);
        } else {
          setArticles(mockArticles);
          setFilteredArticles(mockArticles);
        }

        const { data: secretSetting } = await supabase
          .from('settings')
          .select('value')
          .eq('key', 'secret_article')
          .maybeSingle();
        
        if (secretSetting && secretSetting.value) {
          setSecretArticleData(secretSetting.value);
        } else {
          setSecretArticleData(secretArticle);
        }
      } catch (err) {
        console.error("Error loading articles:", err);
        setArticles(mockArticles);
        setFilteredArticles(mockArticles);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchArticles();
  }, []);

  useEffect(() => {
    const query = searchQuery.trim().toLowerCase();
    
    if (query === 'rohanlovessaliha') {
      setShowSecret(true);
      return;
    } else {
      setShowSecret(false);
    }

    if (query === '') {
      setFilteredArticles(articles);
    } else {
      const filtered = articles.filter(
        article =>
          article.title.toLowerCase().includes(query) ||
          article.description.toLowerCase().includes(query)
      );
      setFilteredArticles(filtered);
    }
  }, [searchQuery, articles]);

  // Helper to highlight matching text
  const highlightText = (text, query) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return (
      <>
        {parts.map((part, i) =>
          part.toLowerCase() === query.toLowerCase() ? (
            <span key={i} className="highlight">{part}</span>
          ) : (
            part
          )
        )}
      </>
    );
  };

  return (
    <div className="articles-container">
      <header className="page-header">
        <div className="header-content">
          <h1 className="page-title">
            written <br/>
            <span className="italic-accent">thoughts</span>
          </h1>
          <p className="page-intro">
            A logbook of technical explorations, design theories, and essays on culture and engineering.
          </p>
        </div>
      </header>

      {/* Search Section */}
      <section className="search-section">
        <div className="search-box">
          <span className="search-icon"></span>
          <input
            type="text"
            placeholder="Search titles, topics, keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>
      </section>

      {/* Articles Grid or Secret */}
      <section className="articles-list-section">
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
        ) : (
          <div className="articles-grid">
            {isLoading ? (
              <div className="articles-loader-container">
                {/* Reserved space for unique loading indicator */}
                <div className="articles-loader">
                  <span className="dot"></span>
                  <span className="dot"></span>
                  <span className="dot"></span>
                </div>
              </div>
            ) : filteredArticles.length > 0 ? (
              filteredArticles.map((article) => (
                <div key={article.id} id={article.id} className="article-card reveal-on-scroll">
                  <div className="article-meta">
                    <span className="article-date">
                      {new Date(article.published_at).toLocaleDateString('en-US', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </span>
                    <span className="read-time">5 min read</span>
                  </div>
                  
                  <h2 className="article-card-title">
                    <Link href={`/articles/${article.id}`}>
                      {highlightText(article.title, searchQuery)}
                    </Link>
                  </h2>
                  
                  <p className="article-card-description">
                    {highlightText(article.description, searchQuery)}
                  </p>

                  <div className="article-card-footer">
                    <Link href={`/articles/${article.id}`} className="read-more-link">
                      Read Article ↗
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-results">
                <p>No thoughts found matching "{searchQuery}"</p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
