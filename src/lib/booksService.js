import { supabase } from './supabase.js';
import { booksData } from './booksData.js';

export const DEFAULT_BOOKSHELF_CONFIG = {
  primaryFilterLabel: 'Top',
  primaryFilterBehavior: 'spotlight', // 'spotlight' (shows spotlight/top books) or 'all' (shows all)
  categories: ['Design & Art', 'Software Craft', 'Philosophy', 'Urdu Literature']
};

/**
 * Maps database snake_case row to frontend camelCase book object
 */
export function dbToBook(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    spineTitle: row.spine_title || row.title,
    author: row.author,
    shortAuthor: row.short_author || (row.author ? row.author.split(' ').pop() : ''),
    category: row.category || 'Philosophy',
    year: row.year || '2024',
    rating: typeof row.rating === 'number' ? row.rating : 5,
    status: row.status || 'Recommended',
    quote: row.quote || '',
    notes: row.notes || '',
    isUrdu: Boolean(row.is_urdu),
    spotlight: Boolean(row.spotlight),
    coverUrl: row.cover_url || '',
    spineUrl: row.spine_url || '',
    spineColor: row.spine_color || '#810100',
    spineTextColor: row.spine_text_color || '#EDEBDD',
    spineWidth: row.spine_width || '38px',
    accentBg: row.accent_bg || '',
    displayOrder: typeof row.display_order === 'number' ? row.display_order : 0
  };
}

/**
 * Maps frontend camelCase book object to database snake_case row
 */
export function bookToDb(book, order = 0) {
  return {
    id: book.id,
    title: book.title,
    spine_title: book.spineTitle || book.title,
    author: book.author,
    short_author: book.shortAuthor || (book.author ? book.author.split(' ').pop() : ''),
    category: book.category || 'Philosophy',
    year: book.year || '2024',
    rating: Number(book.rating) || 5,
    status: book.status || 'Recommended',
    quote: book.quote || '',
    notes: book.notes || '',
    is_urdu: Boolean(book.isUrdu),
    spotlight: Boolean(book.spotlight),
    cover_url: book.coverUrl || null,
    spine_url: book.spineUrl || null,
    spine_color: book.spineColor || '#810100',
    spine_text_color: book.spineTextColor || '#EDEBDD',
    spine_width: book.spineWidth ? (book.spineWidth.endsWith('px') ? book.spineWidth : `${book.spineWidth}px`) : '38px',
    accent_bg: book.accentBg || null,
    display_order: typeof book.displayOrder === 'number' ? book.displayOrder : order,
    updated_at: new Date().toISOString()
  };
}

/**
 * Helper: Save JSON data to Supabase Storage bucket 'portfolio'
 */
export async function saveToStorage(filePath, data) {
  try {
    const jsonStr = JSON.stringify(data, null, 2);
    const body = typeof Blob !== 'undefined'
      ? new Blob([jsonStr], { type: 'application/json' })
      : Buffer.from(jsonStr, 'utf8');

    const { error } = await supabase.storage
      .from('portfolio')
      .upload(filePath, body, {
        contentType: 'application/json',
        upsert: true
      });

    if (error) {
      console.warn(`Storage save warning (${filePath}):`, error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn(`Storage save exception (${filePath}):`, err.message);
    return false;
  }
}

/**
 * Helper: Read JSON data from Supabase Storage bucket 'portfolio'
 */
export async function readFromStorage(filePath) {
  try {
    const { data, error } = await supabase.storage
      .from('portfolio')
      .download(filePath);

    if (!error && data) {
      const text = await data.text();
      return JSON.parse(text);
    }
  } catch (err) {
    // Proceed to HTTP fetch fallback
  }

  try {
    const { data: { publicUrl } } = supabase.storage
      .from('portfolio')
      .getPublicUrl(filePath);

    if (publicUrl) {
      const res = await fetch(`${publicUrl}?t=${Date.now()}`);
      if (res.ok) {
        return await res.json();
      }
    }
  } catch (err) {
    // ignore
  }

  return null;
}

/**
 * Fetch books and filter configuration from Supabase with multi-tier fallback
 */
export async function fetchBooksAndConfig() {
  let books = null;
  let config = null;
  let hasStoredData = false;

  // 1. Try querying native 'books' table
  try {
    const { data: booksDataRows, error: booksErr } = await supabase
      .from('books')
      .select('*')
      .order('display_order', { ascending: true });

    if (!booksErr && booksDataRows && booksDataRows.length > 0) {
      books = booksDataRows.map(dbToBook);
      hasStoredData = true;
    }
  } catch (err) {
    // Table may not exist yet
  }

  // 2. Query settings table for custom filter configuration and/or bookshelf_data
  try {
    const { data: settingsRows, error: settingsErr } = await supabase
      .from('settings')
      .select('key, value')
      .in('key', ['bookshelf_config', 'bookshelf_data']);

    if (!settingsErr && settingsRows && settingsRows.length > 0) {
      const configRow = settingsRows.find(r => r.key === 'bookshelf_config');
      if (configRow?.value) {
        config = {
          ...DEFAULT_BOOKSHELF_CONFIG,
          ...configRow.value
        };
      }

      if (!books || books.length === 0) {
        const booksRow = settingsRows.find(r => r.key === 'bookshelf_data');
        if (booksRow?.value && Array.isArray(booksRow.value) && booksRow.value.length > 0) {
          books = booksRow.value.map((b, idx) => ({
            ...b,
            displayOrder: typeof b.displayOrder === 'number' ? b.displayOrder : idx
          }));
          hasStoredData = true;
        }
      }
    }
  } catch (err) {
    // Proceed to storage fallback
  }

  // 3. Query Supabase Storage JSON (resilient fallback if DB table or settings RLS is blocked)
  if (!books || books.length === 0) {
    try {
      const storageBooks = await readFromStorage('books/bookshelf_data.json');
      if (Array.isArray(storageBooks) && storageBooks.length > 0) {
        books = storageBooks.map((b, idx) => ({
          ...b,
          displayOrder: typeof b.displayOrder === 'number' ? b.displayOrder : idx
        }));
        hasStoredData = true;
      }
    } catch (err) {
      // Fall through
    }
  }

  if (!config) {
    try {
      const storageConfig = await readFromStorage('books/bookshelf_config.json');
      if (storageConfig && typeof storageConfig === 'object') {
        config = {
          ...DEFAULT_BOOKSHELF_CONFIG,
          ...storageConfig
        };
      }
    } catch (err) {
      // Fall through
    }
  }

  // 4. Fallback to default books and default filter configuration
  if (!books || books.length === 0) {
    books = booksData.map((b, idx) => ({
      ...b,
      displayOrder: idx
    }));
  }

  if (!config) {
    config = { ...DEFAULT_BOOKSHELF_CONFIG };
  }

  return { books, config, needsSeed: !hasStoredData };
}

/**
 * Save (insert or update) a book in Supabase with multi-tier persistence
 */
export async function saveBook(bookData, isEditing, currentBooks = []) {
  const book = {
    ...bookData,
    id: bookData.id || bookData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    rating: Number(bookData.rating) || 5,
    spotlight: bookData.spotlight !== undefined ? Boolean(bookData.spotlight) : true,
    isUrdu: Boolean(bookData.isUrdu),
    spineWidth: bookData.spineWidth ? (bookData.spineWidth.endsWith('px') ? bookData.spineWidth : `${bookData.spineWidth}px`) : '38px',
    displayOrder: typeof bookData.displayOrder === 'number' ? bookData.displayOrder : 0
  };

  // Prepend newly added books so they appear immediately at the front of the shelf
  const updatedList = isEditing
    ? currentBooks.map(b => b.id === book.id ? book : b)
    : [book, ...currentBooks.filter(b => b.id !== book.id)];

  let savedCount = 0;
  let errors = [];

  // 1. Attempt write to public.books table
  try {
    const dbRow = bookToDb(book, book.displayOrder);
    const { error: booksErr } = await supabase.from('books').upsert(dbRow);
    if (!booksErr) {
      savedCount++;
    } else {
      errors.push(`books table: ${booksErr.message}`);
    }
  } catch (err) {
    errors.push(`books table: ${err.message}`);
  }

  // 2. Sync to settings.bookshelf_data
  try {
    const { error: settingsError } = await supabase.from('settings').upsert({
      key: 'bookshelf_data',
      value: updatedList
    });
    if (!settingsError) {
      savedCount++;
    } else {
      errors.push(`settings table: ${settingsError.message}`);
    }
  } catch (err) {
    errors.push(`settings table: ${err.message}`);
  }

  // 3. Sync to Supabase Storage ('books/bookshelf_data.json')
  try {
    const storageSuccess = await saveToStorage('books/bookshelf_data.json', updatedList);
    if (storageSuccess) {
      savedCount++;
    } else {
      errors.push('storage: could not write books/bookshelf_data.json');
    }
  } catch (err) {
    errors.push(`storage: ${err.message}`);
  }

  // If none of the 3 destinations succeeded, alert the user with the exact failure details
  if (savedCount === 0) {
    throw new Error(`Failed to save book to database or storage: ${errors.join('; ')}`);
  }

  return { book, books: updatedList };
}

/**
 * Delete a book from Supabase across all storage layers
 */
export async function deleteBook(bookId, currentBooks = []) {
  // 1. Attempt delete from public.books
  try {
    await supabase.from('books').delete().eq('id', bookId);
  } catch (err) {
    // Ignore if table missing
  }

  const updatedList = currentBooks.filter(b => b.id !== bookId);

  // 2. Sync to settings.bookshelf_data
  try {
    await supabase.from('settings').upsert({
      key: 'bookshelf_data',
      value: updatedList
    });
  } catch (err) {
    // Ignore
  }

  // 3. Sync to Supabase Storage
  try {
    await saveToStorage('books/bookshelf_data.json', updatedList);
  } catch (err) {
    // Ignore
  }

  return updatedList;
}

/**
 * Save filter configuration across all storage layers
 */
export async function saveFilterConfig(config) {
  let savedCount = 0;
  let lastError = null;

  // 1. Sync to settings table
  try {
    const { error } = await supabase.from('settings').upsert({
      key: 'bookshelf_config',
      value: config
    });
    if (!error) savedCount++;
    else lastError = error;
  } catch (err) {
    lastError = err;
  }

  // 2. Sync to Supabase Storage
  try {
    const storageSuccess = await saveToStorage('books/bookshelf_config.json', config);
    if (storageSuccess) savedCount++;
  } catch (err) {
    // Ignore
  }

  if (savedCount === 0 && lastError) {
    throw new Error(`Failed to save filter config: ${lastError.message}`);
  }

  return config;
}

/**
 * Seed initial 15 books into Supabase across all available layers
 */
export async function seedInitialBooks(booksToSeed = booksData) {
  // 1. Try seeding to public.books
  try {
    const rows = booksToSeed.map((b, idx) => bookToDb(b, idx));
    await supabase.from('books').upsert(rows);
  } catch (err) {
    // Ignore if table doesn't exist
  }

  // 2. Save to settings.bookshelf_data
  try {
    await supabase.from('settings').upsert({
      key: 'bookshelf_data',
      value: booksToSeed
    });
    await supabase.from('settings').upsert({
      key: 'bookshelf_config',
      value: DEFAULT_BOOKSHELF_CONFIG
    });
  } catch (err) {
    // Ignore
  }

  // 3. Save to Supabase Storage
  try {
    await saveToStorage('books/bookshelf_data.json', booksToSeed);
    await saveToStorage('books/bookshelf_config.json', DEFAULT_BOOKSHELF_CONFIG);
  } catch (err) {
    // Ignore
  }

  return booksToSeed;
}

/**
 * Upload a book asset (cover or spine) to Supabase Storage 'portfolio' bucket
 */
export async function uploadBookAsset(file, type = 'cover', bookSlug = 'book', onProgress) {
  const fileExt = file.name.split('.').pop() || 'png';
  const filePath = `books/${type}s/${bookSlug}-${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from('portfolio')
    .upload(filePath, file, {
      upsert: true,
      onUploadProgress: onProgress
    });

  if (uploadError) {
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  const { data: { publicUrl } } = supabase.storage
    .from('portfolio')
    .getPublicUrl(filePath);

  return publicUrl;
}
