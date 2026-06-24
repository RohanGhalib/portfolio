import Image from 'next/image';
import './Footer.css';

export default function Footer() {
  return (
    <>
      <div className="footer-pattern-separator"></div>
      <footer className="footer-section">
        <div className="footer-content">
          <h1 className="footer-title">
            <span className="italic-accent">you are the way & the wayfarers.</span>
          </h1>
          <div className="footer-details">
            <div className="footer-logo-container">
              <Image 
                src="/logo-maroon.svg" 
                alt="Rohan Ghalib" 
                width={600} 
                height={250} 
                className="footer-logo"
              />
            </div>
            <div className="footer-links">
              <ul>
                <li><a href="mailto:contact@rohanghalib.com">MAIL</a></li>
                <li><a href="/projects">WORK</a></li>
                <li><a href="/design">DESIGN</a></li>
                <li><a href="/articles">ARTICLES</a></li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

