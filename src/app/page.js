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
    </div>
  );
}
