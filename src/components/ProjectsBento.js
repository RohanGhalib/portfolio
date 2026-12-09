'use client';

import { useState } from 'react';
import Link from 'next/link';

const CATEGORY_LABELS = {
  all: 'All',
  event: 'Events & Hackathons',
  software: 'Software',
  community: 'Community',
  experiment: 'Experiments',
};

export default function ProjectsBento({ projects = [] }) {
  const [filter, setFilter] = useState('all');

  const categories = ['all', ...Array.from(new Set(projects.map((p) => p.category || 'software')))];
  const visible =
    filter === 'all'
      ? projects
      : projects.filter((p) => (p.category || 'software') === filter);

  return (
    <>
      <div className="bento-filter-bar" role="tablist" aria-label="Filter projects by category">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={filter === cat}
            onClick={() => setFilter(cat)}
            className={`bento-filter-btn ${filter === cat ? 'active' : ''}`}
          >
            {CATEGORY_LABELS[cat] || cat}
          </button>
        ))}
      </div>

      <section className="projects-grid-section">
        <div className="projects-bento-grid">
          {visible.map((project, idx) => {
            const isLarge = project.size === 'large';
            const hasCover = Boolean(project.cover_image);
            const categoryLabel =
              project.category === 'event'
                ? 'Event'
                : project.category === 'community'
                ? 'Community'
                : project.category === 'experiment'
                ? 'Experiment'
                : 'Software';

            return (
              <article
                key={project.id}
                className={`project-card ${isLarge ? 'bento-large' : 'bento-small'} ${
                  hasCover ? 'has-cover' : project.bgClass || 'cherry-bg'
                } is-revealed`}
              >
                {hasCover && (
                  <div className="project-cover-bg" aria-hidden="true">
                    <img
                      src={project.cover_image}
                      alt=""
                      className="project-cover-img"
                    />
                    <div className="project-cover-scrim" />
                  </div>
                )}

                <div className="project-card-inner">
                  <div>
                    <div className="project-card-header">
                      <span className="project-number">0{idx + 1}</span>
                      <span className="project-tag">
                        {categoryLabel}
                        {project.year ? ` · ${project.year}` : ''}
                      </span>
                    </div>

                    <div className="project-card-body">
                      <h2 className="project-card-title">{project.title}</h2>
                      {project.stats && (
                        <div className="project-card-stats">{project.stats}</div>
                      )}
                      <p className="project-card-description">{project.description}</p>

                      <div className="project-card-tags">
                        {(project.tags || []).map((tag) => (
                          <span key={tag} className="project-tag-pill">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="project-card-footer">
                    <Link href={`/projects/${project.id}`} className="project-action-link">
                      Read Notes →
                    </Link>
                    {project.url && project.url !== '#' && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="project-action-link"
                      >
                        Visit ↗
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
