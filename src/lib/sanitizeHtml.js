/**
 * Lightweight, zero-dependency HTML sanitizer safe for Node.js / Vercel Serverless.
 * Avoids jsdom / isomorphic-dompurify ESM/CJS crashes in serverless runtimes.
 */
export function sanitizeHtml(html) {
  if (!html || typeof html !== 'string') return '';

  return html
    // Remove dangerous block elements and their contents
    .replace(/<(script|style|iframe|object|embed|noscript|template)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    // Remove unclosed / self-closing dangerous elements
    .replace(/<\/?(script|style|iframe|object|embed|meta|link|base|noscript|template)\b[^>]*\/?>/gi, '')
    // Remove inline event handlers (on*) and srcdoc
    .replace(/\s+(on[a-z]+|srcdoc)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    // Neutralize javascript:, vbscript:, and data:text/html URIs in URL attributes
    .replace(
      /\s+(href|src|action|formaction|xlink:href)\s*=\s*(["'])\s*(?:javascript|vbscript|data\s*:\s*text\/html)\s*:[^"']*\2/gi,
      ' $1="#"'
    )
    .replace(
      /\s+(href|src|action|formaction|xlink:href)\s*=\s*(?:javascript|vbscript|data\s*:\s*text\/html)\s*:[^\s>]+/gi,
      ' $1="#"'
    );
}
