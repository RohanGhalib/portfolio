import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchBackend } from '@/lib/api';
import '../page.css';

export const dynamic = 'force-dynamic';

export default async function ProjectDetailPage({ params }) {
  const { id } = await params;
  let project = null;
  try {
    project = await fetchBackend(`/api/projects/${encodeURIComponent(id)}`);
  } catch (err) {
    // handled below
  }

  if (!project) {
    notFound();
  }

  return (
    <div className="projects-container">
      <div style={{ maxWidth: '860px', margin: '0 auto' }}>
        <Link href="/projects" className="back-link" style={{ display: 'inline-block', marginBottom: '2rem' }}>
          ← back to projects
        </Link>

        {project.cover_image && (
          <div style={{
            borderRadius: '28px',
            overflow: 'hidden',
            marginBottom: '2.5rem',
            maxHeight: '420px',
            border: '1px solid rgba(27,23,23,0.12)'
          }}>
            <img
              src={project.cover_image}
              alt={project.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>
        )}

        <div style={{
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: '0.8rem',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'var(--cherry-red)',
          marginBottom: '0.75rem'
        }}>
          {project.category} {project.year ? `· ${project.year}` : ''} {project.role ? `· ${project.role}` : ''}
        </div>

        <h1 className="page-title" style={{ fontSize: 'clamp(3rem, 6vw, 5rem)', marginBottom: '1rem' }}>
          {project.title}
        </h1>

        <p className="page-intro" style={{ marginBottom: '1.5rem' }}>
          {project.description}
        </p>

        <div className="project-card-tags" style={{ marginBottom: '2rem' }}>
          {(project.tags || []).map((t) => (
            <span
              key={t}
              className="project-tag-pill"
              style={{
                backgroundColor: 'rgba(27,23,23,0.06)',
                borderColor: 'rgba(27,23,23,0.15)',
                color: 'var(--noir-black)'
              }}
            >
              {t}
            </span>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '1.25rem', marginBottom: '3rem', flexWrap: 'wrap' }}>
          {project.url && project.url !== '#' && (
            <a href={project.url} target="_blank" rel="noopener noreferrer" className="project-action-link">
              Visit Live ↗
            </a>
          )}
          {project.github_url && (
            <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="project-action-link">
              GitHub Repo ↗
            </a>
          )}
        </div>

        {project.content_html && (
          <div
            style={{
              borderTop: '1px solid rgba(27,23,23,0.12)',
              paddingTop: '2rem',
              fontFamily: '"Apple Garamond", "Garamond", serif',
              fontSize: '1.35rem',
              lineHeight: 1.7,
              color: 'var(--noir-black)'
            }}
            dangerouslySetInnerHTML={{ __html: project.content_html }}
          />
        )}
      </div>
    </div>
  );
}
