import { getProjects } from '@/lib/api';
import { mockProjects } from '@/lib/mockData';
import ProjectsBento from '@/components/ProjectsBento';
import './page.css';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: "Projects | Rohan Ghalib",
  description: "Events, software platforms, community infrastructure, and experiments by Rohan Ghalib.",
};

export default async function Projects() {
  let projects = mockProjects;
  try {
    const apiProjects = await getProjects();
    if (Array.isArray(apiProjects) && apiProjects.length > 0) {
      projects = apiProjects;
    }
  } catch (err) {
    // Fallback to mockProjects
  }

  return (
    <div className="projects-container">
      <header className="page-header">
        <div className="header-content">
          <h1 className="page-title">
            selected <br />
            <span className="italic-accent">projects</span>
          </h1>
          <p className="page-intro">
            Hackathons, community platforms, software products, and hardware experiments I&apos;ve organized and shipped.
          </p>
        </div>
      </header>

      <ProjectsBento projects={projects} />
    </div>
  );
}
