import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import { mockPhotos } from '@/lib/mockData';
import './page.css';

export const metadata = {
  title: "Design Portfolio | Rohan Ghalib",
  description: "A digital gallery showcasing typography, visual layout patterns, and artistic captures.",
};

export default async function Design() {
  const { data: dbPhotos } = await supabase
    .from('photos')
    .select('*')
    .order('display_order', { ascending: true });

  const photos = (dbPhotos && dbPhotos.length > 0) ? dbPhotos : mockPhotos;

  return (
    <div className="design-container">
      <header className="page-header">
        <div className="header-content">
          <Link href="/" className="back-link">← back home</Link>
          <h1 className="page-title">
            visual <br/>
            <span className="italic-accent">design</span>
          </h1>
          <p className="page-intro">
            A repository of calligraphic structures, graphic layouts, and captures expressing the Urdu-Heritage-Modern style.
          </p>
        </div>
      </header>

      {/* Masonry Photo Gallery */}
      <section className="gallery-section">
        <div className="masonry-gallery">
          {photos.map((photo, idx) => (
            <div key={idx} className="gallery-item">
              <div className="gallery-image-wrapper">
                <Image
                  src={photo.src}
                  alt={photo.title}
                  width={600}
                  height={800} // High default height to preserve sizing, CSS auto will handle aspect
                  className="gallery-image"
                  loading="lazy"
                />
                <div className="gallery-item-overlay">
                  <span className="gallery-item-number">0{idx + 1}</span>
                  <h3 className="gallery-item-title">{photo.title}</h3>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
