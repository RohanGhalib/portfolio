import Image from 'next/image';
import { getProjects, getArticles } from '@/lib/api';
import { mockProjects, mockArticles } from '@/lib/mockData';
import './page.css';
import AboutBio from '@/components/AboutBio';
import SkillsMarquee from '@/components/SkillsMarquee';

export const dynamic = 'force-dynamic';

export default async function Home() {
  let projects = mockProjects;
  let articles = mockArticles;

  try {
    const [apiProjects, apiArticles] = await Promise.all([
      getProjects(),
      getArticles(),
    ]);
    if (Array.isArray(apiProjects) && apiProjects.length > 0) projects = apiProjects;
    if (Array.isArray(apiArticles) && apiArticles.length > 0) articles = apiArticles;
  } catch (err) {
    // Fallback to local mock data if backend is offline during build
  }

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
    </div>
  );
}
