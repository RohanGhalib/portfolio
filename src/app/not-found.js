import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="not-found-container" style={{
      minHeight: '80vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: '12rem 2rem 6rem',
    }}>
      <span style={{
        fontFamily: 'Arial, sans-serif',
        fontSize: '0.85rem',
        fontWeight: 700,
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
        color: 'var(--cherry-red)',
        marginBottom: '1rem',
      }}>
        404 — Page Not Found
      </span>
      <h1 style={{
        fontFamily: '"Apple Garamond", "Garamond", serif',
        fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
        fontWeight: 400,
        color: 'var(--foreground)',
        marginBottom: '1rem',
        lineHeight: 1.1,
      }}>
        This page seems to have wandered off.
      </h1>
      <p style={{
        fontFamily: 'Arial, sans-serif',
        fontSize: '1rem',
        color: 'var(--foreground)',
        opacity: 0.75,
        maxWidth: '480px',
        lineHeight: 1.6,
        marginBottom: '2.5rem',
      }}>
        The path you requested does not exist or may have been archived.
      </p>
      <Link href="/" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        fontFamily: 'Arial, sans-serif',
        fontSize: '0.85rem',
        fontWeight: 700,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: 'var(--cotton)',
        backgroundColor: 'var(--cherry-red)',
        padding: '0.75rem 1.6rem',
        borderRadius: '9999px',
        textDecoration: 'none',
        transition: 'opacity 0.2s',
      }}>
        ← Return Home
      </Link>
    </div>
  );
}
