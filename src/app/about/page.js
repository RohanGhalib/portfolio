import Link from 'next/link';
import Image from 'next/image';
import '../globals.css'
import './page.css';
export const metadata = {
  title: "About Me | Rohan Ghalib",
  description: "Learn more about Rohan Ghalib - a passionate developer and designer crafting unique digital experiences.",
};

export default function About() {
  return (
    <div className="about-container">
    

      <section className="about-content-section">
        <div className="about-grid">
          {/* Profile Photo */}
          <div className="about-photo-card">
            <div className="profile-image-container">
              <Image
                src="/profile.jpg"
                alt="Muhammad Rohan Ghalib"
                width={500}
                height={500}
                className="profile-image"
                priority
              />
            </div>
            <div className="profile-title ">
              <h2>Muhammad Rohan Ghalib</h2>
              <p className='nastaliq'>پیار سے غالب کہتے ہیں۔</p>
            </div>
          </div>

          {/* Details / Text */}
          <div className="about-text-card">
            <h3 className="about-section-heading">Biography</h3>
            <p className="about-paragraph">
              I am a developer and designer from Bahawalpur. 18. I build things for a living and think too much as a hobby, or maybe the other way around, I am not sure anymore.
            </p>
            <p className="about-paragraph">
              I move between things. Technical, philosophical, creative..... it never feels like switching, just continuing. I care a lot about where I am from, more than I used to admit. That shows up in the work whether I intend it to or not.
            </p>
            <p className="about-paragraph">
              I'm probably better understood by what I make than what I say about myself. Which is maybe why writing a bio is difficult.
            </p>

            <h3 className="about-section-heading mt-4">Connect</h3>
            <div className="about-social-links">
              <a href="https://instagram.com/rohanghalib" target="_blank" rel="noopener noreferrer" className="about-social-btn">Instagram ↗</a>
              <a href="https://github.com/rohanghalib" target="_blank" rel="noopener noreferrer" className="about-social-btn">GitHub ↗</a>
              <a href="https://linkedin.com/in/rohanghalib" target="_blank" rel="noopener noreferrer" className="about-social-btn">LinkedIn ↗</a>
              <a href="mailto:muhammadrohanghalib@gmail.com" className="about-social-btn">Email ↗</a>
            </div>

         
          </div>
        </div>
      </section>
    </div>
  );
}
