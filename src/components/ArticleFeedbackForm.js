'use client';

import { useState } from 'react';

export default function ArticleFeedbackForm() {
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    setStatus('submitting');
    setErrorMessage('');

    try {
      const response = await fetch('/api/send-message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message, email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send message.');
      }

      setStatus('success');
      setMessage('');
      setEmail('');
    } catch (err) {
      console.error('Error submitting feedback form:', err);
      setStatus('error');
      setErrorMessage(err.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <div className="article-footer-card">
      <h3>Thanks for reading.</h3>
      <p style={{ marginBottom: '0.5rem' }}>
        Interested in discussing? Send me a message below.
      </p>

      <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '0.5rem' }}>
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
            ✓ Message sent successfully! Thank you for reaching out.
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
          disabled={status === 'submitting' || !message.trim()}
          style={{
            alignSelf: 'flex-start',
            border: 'none',
            cursor: status === 'submitting' ? 'not-allowed' : 'pointer',
            opacity: (status === 'submitting' || !message.trim()) ? 0.6 : 1,
            transition: 'all 0.2s',
          }}
        >
          {status === 'submitting' ? 'Sending...' : 'Send me a message'}
        </button>
      </form>
    </div>
  );
}
