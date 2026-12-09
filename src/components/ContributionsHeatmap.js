'use client';

import { useEffect, useState } from 'react';
import { getContributions } from '@/lib/api';
import './ContributionsHeatmap.css';

function cellColor(count, maxCount) {
  if (count <= 0) return 'rgba(27, 23, 23, 0.06)';
  const ratio = count / Math.max(1, maxCount);
  if (ratio < 0.25) return 'rgba(129, 1, 0, 0.24)';
  if (ratio < 0.5) return 'rgba(129, 1, 0, 0.48)';
  if (ratio < 0.75) return 'rgba(129, 1, 0, 0.75)';
  return '#630000';
}

export default function ContributionsHeatmap() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    let mounted = true;
    getContributions()
      .then((res) => {
        if (mounted) setData(res);
      })
      .catch(() => {
        if (mounted) setData(null);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <section className="heatmap-section" aria-label="GitHub contributions loading">
        <div className="heatmap-skeleton" />
      </section>
    );
  }

  if (!data || !data.weeks || data.weeks.length === 0) {
    return null;
  }

  const maxCount = Math.max(
    1,
    ...data.weeks.flatMap((w) => w.map((d) => d.count))
  );

  return (
    <section className="heatmap-section reveal-on-scroll" aria-label="GitHub contributions">
      <div className="heatmap-header">
        <div className="heatmap-title-group">
          <span className="heatmap-count">{data.total.toLocaleString()}</span>
          <span className="heatmap-label">contributions in the last year</span>
        </div>
        <span className="heatmap-meta">
          {hovered ? `${hovered.count} on ${hovered.date}` : `@${data.username}`}
        </span>
      </div>

      <div className="heatmap-scroll">
        <svg
          viewBox={`0 0 ${data.weeks.length * 15} 102`}
          className="heatmap-svg"
          role="img"
          aria-label="GitHub contribution heatmap"
        >
          {data.weeks.map((week, wi) =>
            week.map((day, di) => (
              <rect
                key={day.date}
                x={wi * 15}
                y={di * 15}
                width={12}
                height={12}
                rx={2}
                fill={cellColor(day.count, maxCount)}
                onMouseEnter={() => setHovered(day)}
                onMouseLeave={() => setHovered(null)}
                className="heatmap-cell"
              />
            ))
          )}
        </svg>
      </div>
    </section>
  );
}
