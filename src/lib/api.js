const BACKEND_URL = process.env.BACKEND_URL || 'http://127.0.0.1:8000';

function resolveUrl(path) {
  if (typeof window !== 'undefined') {
    return path;
  }
  return `${BACKEND_URL}${path}`;
}

export async function fetchBackend(path, options = {}) {
  const res = await fetch(resolveUrl(path), {
    cache: 'no-store',
    ...options,
  });
  if (!res.ok) {
    throw new Error(`Backend request failed: ${res.status} (${path})`);
  }
  return res.json();
}

export async function getProjects() {
  return fetchBackend('/api/projects');
}

export async function getArticles() {
  return fetchBackend('/api/articles');
}

export async function getArticleById(id, password) {
  const qs = password ? `?password=${encodeURIComponent(password)}` : '';
  return fetchBackend(`/api/articles/${encodeURIComponent(id)}${qs}`);
}

export async function getBooks() {
  return fetchBackend('/api/books');
}

export async function getPhotos() {
  return fetchBackend('/api/photos');
}

export async function getContributions() {
  return fetchBackend('/api/contributions');
}

export function parsePublishedDate(raw) {
  if (raw === null || raw === undefined || raw === '') {
    return new Date();
  }
  const asNum = typeof raw === 'number' ? raw : /^\d+$/.test(String(raw).trim()) ? Number(raw) : NaN;
  const date = !Number.isNaN(asNum) ? new Date(asNum) : new Date(raw);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}
