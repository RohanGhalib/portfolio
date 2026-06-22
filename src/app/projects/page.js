import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { mockProjects } from '@/lib/mockData';
import './page.css';

export const metadata = {
  title: "Projects | Rohan Ghalib",
  description: "A showcase of things built by Rohan Ghalib, ranging from portals to outreach platforms.",
};

export default async function Projects() {
  const { data: dbProjects } = await supabase
    .from('projects')
    .select('id, title, description, url, tags, bgClass:bg_class, accentColor:accent_color')
    .order('created_at', { ascending: true });

  const projects = (dbProjects && dbProjects.length > 0) ? dbProjects : mockProjects;

  return (
    <div className="projects-container">
      <header className="page-header">
        <div className="header-content">
          <Link href="/" className="back-link">← back home</Link>
          <h1 className="page-title">
            selected <br/>
            <span className="italic-accent">projects</span>
          </h1>
          <p className="page-intro">
            A comprehensive archive of tools, platforms, and interactive spaces I've engineered and styled.
          </p>
        </div>
      </header>

      <section className="projects-grid-section">
        <div className="projects-grid">
          {projects.map((project, idx) => (
            <div key={project.id} className={`project-card ${project.bgClass}`}>
              <div className="project-card-header">
                <span className="project-number">0{idx + 1}</span>
                <span className="project-tag">Web App</span>
              </div>
              
              <div className="project-card-body">
                <h2 className="project-card-title">{project.title}</h2>
                <p className="project-card-description">{project.description}</p>
                
                <div className="project-card-tags">
                  {project.tags.map(tag => (
                    <span key={tag} className="project-tag-pill">{tag}</span>
                  ))}
                </div>
              </div>

              <div className="project-card-footer">
                <a href={project.url} target="_blank" rel="noopener noreferrer" className="project-action-link">
                  Launch Platform ↗
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
