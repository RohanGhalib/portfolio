import Image from 'next/image';
import { getPhotos } from '@/lib/api';
import { mockPhotos } from '@/lib/mockData';
import './page.css';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: "Design Portfolio | Rohan Ghalib",
  description: "A digital gallery showcasing typography, visual layout patterns, and artistic captures.",
};

export default async function Design() {
  let photos = mockPhotos;
  try {
    const apiPhotos = await getPhotos();
    if (Array.isArray(apiPhotos) && apiPhotos.length > 0) {
      photos = apiPhotos;
    }
  } catch (err) {
    // Fallback to mockPhotos
  }

  return (
    <div className="design-container">
      <header className="page-header">
        <div className="header-content">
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
                  height={800}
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
