import Image from 'next/image';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { mockProjects, mockArticles } from '@/lib/mockData';
import './page.css';
import AboutBio from '@/components/AboutBio';
import SkillsMarquee from '@/components/SkillsMarquee';

export default async function Home() {
  // Fetch from Supabase
  const { data: dbProjects } = await supabase
    .from('projects')
    .select('id, title, description, url, tags, bgClass:bg_class, accentColor:accent_color')
    .order('created_at', { ascending: true });

  const { data: dbArticles } = await supabase
    .from('articles')
    .select('*')
    .order('published_at', { ascending: false });

  // Use database data if available and populated with enough items, otherwise fallback to local mock data
  const projects = (dbProjects && dbProjects.length >= 3) ? dbProjects : mockProjects;
  const articles = (dbArticles && dbArticles.length >= 2) ? dbArticles : mockArticles;

  // Take some items for the home page recent grid
  const recentProjects = projects.slice(0, 3);
  const recentArticles = articles.slice(0, 2);

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="calligraphy-logo-container">
            <Image 
              src="/logo.svg" 
              alt="Rohan Ghalib" 
              width={900} 
              height={400} 
              className="calligraphy-logo"
              priority
            />
          </div>
          <p className="hero-quote">YOU ARE THE WAY &amp; THE WAYFARERS.</p>
        </div>
      </section>

      {/* About Section */}
      <div className="home-about-section">
        <AboutBio />
      </div>
      <SkillsMarquee />
      {/* Recent Things (Bento Grid) Section */}
      <section className="work-grid">
        <div className="grid-header">
          <h2>recent <br/> <span className="italic-accent">things</span></h2>
          <p className="grid-subtitle">a selection of things I've built, written, or designed recently.</p>
        </div>

        <div className="bento-container" data-stagger>
          {/* Bento Item 1: Project (Large) */}
          <div className="bento-item large-card cherry-card reveal-on-scroll">
            <div className="bento-content">
              <span className="bento-tag">Featured Project</span>
              <h3 className="bento-title">{recentProjects[0].title}</h3>
              <p className="bento-description">{recentProjects[0].description}</p>
              <div className="bento-tags">
                {recentProjects[0].tags.map(tag => (
                  <span key={tag} className="tag-pill">{tag}</span>
                ))}
              </div>
              <a href={recentProjects[0].url} target="_blank" rel="noopener noreferrer" className="bento-link">
                View Project ↗
              </a>
            </div>
          </div>

          {/* Bento Item 2: Article (Tall) */}
          <div className="bento-item tall-card cotton-card reveal-on-scroll">
            <div className="bento-content">
              <span className="bento-tag">Writing</span>
              <h3 className="bento-title">{recentArticles[0].title}</h3>
              <p className="bento-description">{recentArticles[0].description}</p>
              <span className="bento-date">
                {new Date(recentArticles[0].published_at).toLocaleDateString('en-US', {
                  month: 'short',
                  year: 'numeric'
                })}
              </span>
              <Link href={`/articles#${recentArticles[0].id}`} className="bento-link dark-link">
                Read Article ↗
              </Link>
            </div>
          </div>

          {/* Bento Item 3: Project (Normal) */}
          <div className="bento-item normal-card noir-card reveal-on-scroll">
            <div className="bento-content">
              <span className="bento-tag">Project</span>
              <h3 className="bento-title">{recentProjects[1].title}</h3>
              <p className="bento-description">{recentProjects[1].description}</p>
              <div className="bento-tags">
                {recentProjects[1].tags.map(tag => (
                  <span key={tag} className="tag-pill">{tag}</span>
                ))}
              </div>
              <a href={recentProjects[1].url} className="bento-link">
                Explore ↗
              </a>
            </div>
          </div>

          {/* Bento Item 4: Calligraphy Mood Block */}
          <div className="bento-item normal-card mood-card reveal-on-scroll">
            <div className="mood-overlay"></div>
            <div className="bento-content mood-content">
              <span className="urdu-pattern-text">غالب</span>
              <p className="mood-quote">"رنگِ محفل چاہتا ہے اک مکمل انقلاب"</p>
            </div>
          </div>

          {/* Bento Item 5: Article (Normal) */}
          <div className="bento-item large-card cotton-card reveal-on-scroll">
            <div className="bento-content">
              <span className="bento-tag">Recent Article</span>
              <h3 className="bento-title">{recentArticles[1].title}</h3>
              <p className="bento-description">{recentArticles[1].description}</p>
              <Link href={`/articles#${recentArticles[1].id}`} className="bento-link dark-link">
                Read Thoughts ↗
              </Link>
            </div>
          </div>

          {/* Bento Item 6: Project (Normal) */}
          <div className="bento-item normal-card cherry-card reveal-on-scroll">
            <div className="bento-content">
              <span className="bento-tag">Project</span>
              <h3 className="bento-title">{recentProjects[2].title}</h3>
              <p className="bento-description">{recentProjects[2].description}</p>
              <a href={recentProjects[2].url} className="bento-link">
                View ↗
              </a>
            </div>
          </div>
        </div>

        <div className="grid-actions">
          <Link href="/projects" className="view-all-btn">
            view all projects ↗
          </Link>
          <Link href="/articles" className="view-all-btn outline">
            read all articles ↗
          </Link>
        </div>
      </section>
    </div>
  );
}
