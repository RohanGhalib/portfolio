'use client';

import { useState, useEffect } from 'react';
import './StoryShareModal.css';

export default function StoryShareModal({ article, onClose }) {
  const [isCopied, setIsCopied] = useState(false);
  const [articleUrl, setArticleUrl] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setArticleUrl(window.location.origin + '/articles/' + article.id);
    }
  }, [article.id]);

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          url: articleUrl
        });
      } catch (err) {
        console.log('Native share cancelled or failed:', err);
      }
    } else {
      // Fallback to copying link
      handleCopyLink();
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(articleUrl);
      setIsCopied(true);
      setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  return (
    <div className="story-share-overlay" onClick={onClose}>
      <div className="story-share-modal" onClick={(e) => e.stopPropagation()}>
        {/* iOS style top drawer handle bar */}
        <div className="drawer-handle"></div>

        {/* X Close Trigger */}
        <button type="button" className="drawer-close-trigger" onClick={onClose} aria-label="Close dialog">
          &times;
        </button>

        {/* Blurred hero image background underlay */}
        {article.featured_image_url && (
          <div 
            className="story-drawer-blur-bg"
            style={{ backgroundImage: `url(${article.featured_image_url})` }}
          />
        )}
        <div className="story-drawer-overlay-layer"></div>

        <h3 className="story-modal-title">Share Thought</h3>
        <p className="story-modal-subtitle">Share this writing with others</p>

        {/* Action Panel: Native Share at the top, Copy Link at the bottom */}
        <div className="story-modal-actions">
          <button 
            type="button" 
            className="story-download-btn"
            onClick={handleNativeShare}
          >
            {/* Share icon */}
            <svg viewBox="0 0 24 24" className="btn-icon" xmlns="http://www.w3.org/2000/svg">
              <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92c0-1.61-1.31-2.92-2.92-2.92z"/>
            </svg>
            Share
          </button>
          
          <button 
            type="button" 
            className="story-close-btn" 
            onClick={handleCopyLink}
          >
            {isCopied ? (
              <>
                {/* Checkmark icon */}
                <svg viewBox="0 0 24 24" className="btn-icon" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="currentColor"/>
                </svg>
                Copied!
              </>
            ) : (
              <>
                {/* Link icon */}
                <svg viewBox="0 0 24 24" className="btn-icon" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/>
                </svg>
                Copy Link
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
