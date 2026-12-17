'use client';

import { useState, useMemo } from 'react';
import './ArticleMediaGrid.css';

function extractUrls(val) {
  if (!val) return [];

  if (typeof val === 'string') {
    return val
      .split(/[\n,]+/)
      .map((item) => item.trim())
      .filter((item) => /^(https?:\/\/|\/)/i.test(item));
  }

  if (Array.isArray(val)) {
    return val
      .flatMap((item) => {
        if (!item) return [];
        if (typeof item === 'string') return extractUrls(item);
        const candidate =
          item.url || item.file?.url || item.external?.url || item.src || '';
        return candidate ? [String(candidate).trim()] : [];
      })
      .filter(Boolean);
  }

  if (typeof val === 'object') {
    const candidate =
      val.url || val.file?.url || val.external?.url || val.src || '';
    return candidate ? [String(candidate).trim()] : [];
  }

  return [];
}

export function collectArticleImages(article) {
  if (!article) return [];
  const raw = [
    ...extractUrls(article.cover_image),
    ...extractUrls(article.featured_image_url),
    ...extractUrls(article.additional_images),
  ];
  return Array.from(new Set(raw));
}

export default function ArticleMediaGrid({ article, variant = 'card', alt }) {
  const [failedUrls, setFailedUrls] = useState({});

  const allUrls = useMemo(() => collectArticleImages(article), [article]);
  const visibleUrls = allUrls.filter((u) => !failedUrls[u]);

  if (visibleUrls.length === 0) return null;

  const displayUrls = visibleUrls.slice(0, 4);
  const extraCount = Math.max(0, visibleUrls.length - 4);
  const count = displayUrls.length;

  return (
    <div className={`media-collage media-collage--${variant} media-collage--count-${count}`}>
      {displayUrls.map((url, idx) => (
        <div
          key={url}
          className={`media-collage-tile ${count === 3 && idx === 0 ? 'is-featured-span' : ''}`}
        >
          <img
            src={url}
            alt={alt || article?.title || 'Post image'}
            className="media-collage-img"
            loading={variant === 'hero' && idx === 0 ? 'eager' : 'lazy'}
            decoding="async"
            onError={() =>
              setFailedUrls((prev) => ({
                ...prev,
                [url]: true,
              }))
            }
          />
          {idx === 3 && extraCount > 0 && (
            <div className="media-collage-more">+{extraCount}</div>
          )}
        </div>
      ))}
    </div>
  );
}
