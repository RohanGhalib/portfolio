'use client';

import { useState, useEffect } from 'react';

export default function ArticleFeedbackForm({ articleId }) {
  const [authorName, setAuthorName] = useState('');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [errorMessage, setErrorMessage] = useState('');
  const [comments, setComments] = useState([]);

  useEffect(() => {
    if (!articleId) return;
    let cancelled = false;

    const loadComments = async () => {
      try {
        const res = await fetch(`/api/comments/${encodeURIComponent(articleId)}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data)) {
          setComments(data);
        }
      } catch (err) {
        console.error('Error loading comments:', err);
      }
    };

    loadComments();
    return () => {
      cancelled = true;
    };
  }, [articleId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim() || !articleId) return;

    setStatus('submitting');
    setErrorMessage('');

    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          article_id: articleId,
          comment_text: message.trim(),
          author_name: authorName.trim() || 'Anonymous Reader',
          email: email.trim() || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.error || 'Failed to submit comment.');
      }

      setStatus('success');
      setAuthorName('');
      setMessage('');
      setEmail('');
    } catch (err) {
      console.error('Error submitting comment:', err);
      setStatus('error');
      setErrorMessage(err.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <>
    <div className="article-footer-card">
      <h3>Thanks for reading.</h3>
      <p style={{ marginBottom: '0.5rem' }}>
        Interested in discussing? Leave a comment below.
      </p>

      <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '0.5rem' }}>
        <input
          type="text"
          placeholder="Your name (optional)"
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          disabled={status === 'submitting' || status === 'success'}
          style={{
            width: '100%',
            padding: '1rem',
            borderRadius: '16px',
            border: '1px solid rgba(237, 235, 221, 0.2)',
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            color: 'var(--cotton)',
            outline: 'none',
            fontFamily: 'Arial, sans-serif',
            fontSize: '1rem',
            transition: 'border-color 0.2s',
          }}
          className="feedback-name-input"
        />

        <input
          type="email"
          placeholder="Your email (optional, if you want a reply)"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={status === 'submitting' || status === 'success'}
          style={{
            width: '100%',
            padding: '1rem',
            borderRadius: '16px',
            border: '1px solid rgba(237, 235, 221, 0.2)',
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            color: 'var(--cotton)',
            outline: 'none',
            fontFamily: 'Arial, sans-serif',
            fontSize: '1rem',
            transition: 'border-color 0.2s',
          }}
          className="feedback-email-input"
        />

        <textarea
          placeholder="Type your comments here...."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          rows={4}
          disabled={status === 'submitting' || status === 'success'}
          style={{
            width: '100%',
            padding: '1rem',
            borderRadius: '16px',
            border: '1px solid rgba(237, 235, 221, 0.2)',
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            color: 'var(--cotton)',
            outline: 'none',
            fontFamily: 'Arial, sans-serif',
            fontSize: '1rem',
            lineHeight: '1.5',
            resize: 'vertical',
            transition: 'border-color 0.2s',
          }}
          className="feedback-textarea"
        />

        {status === 'success' && (
          <p style={{ color: '#4caf50', fontSize: '0.95rem', margin: '0', animation: 'fadeIn 0.4s ease' }}>
            ✓ Comment submitted for review! It will appear once approved.
          </p>
        )}

        {status === 'error' && (
          <p style={{ color: '#ff5252', fontSize: '0.95rem', margin: '0', animation: 'fadeIn 0.4s ease' }}>
            ✕ {errorMessage}
          </p>
        )}

        <button
          type="submit"
          className="talk-btn"
          disabled={status === 'submitting' || !message.trim() || !articleId}
          style={{
            alignSelf: 'flex-start',
            border: 'none',
            cursor: status === 'submitting' ? 'not-allowed' : 'pointer',
            opacity: (status === 'submitting' || !message.trim() || !articleId) ? 0.6 : 1,
            transition: 'all 0.2s',
          }}
        >
          {status === 'submitting' ? 'Posting...' : 'Post comment'}
        </button>
      </form>
    </div>

    {comments.length > 0 && (
      <div style={{ marginTop: '3.5rem' }}>
        <h3
          style={{
            fontFamily: 'var(--article-font-family, "Apple Garamond", "Garamond", serif)',
            fontSize: '1.85rem',
            fontWeight: 400,
            marginBottom: '1.5rem',
            color: 'var(--noir-black)',
          }}
        >
          Comments ({comments.length})
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {comments.map((c) => (
            <div
              key={c.id}
              style={{
                padding: '1.5rem',
                borderRadius: '20px',
                border: '1px solid rgba(27, 23, 23, 0.12)',
                backgroundColor: 'rgba(27, 23, 23, 0.03)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  gap: '1rem',
                  marginBottom: '0.6rem',
                  fontFamily: 'Arial, sans-serif',
                  fontSize: '0.85rem',
                }}
              >
                <strong style={{ color: 'var(--noir-black)', fontWeight: 600 }}>
                  {c.author_name || 'Anonymous Reader'}
                </strong>
                {c.created_at && (
                  <span style={{ opacity: 0.55 }}>
                    {new Date(c.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                )}
              </div>
              <p
                style={{
                  margin: 0,
                  fontFamily: 'Arial, sans-serif',
                  fontSize: '1rem',
                  lineHeight: 1.6,
                  color: 'var(--noir-black)',
                  opacity: 0.88,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {c.comment_text}
              </p>
            </div>
          ))}
        </div>
      </div>
    )}
    </>
  );
}
