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
 * Fetch books and filter configuration from Supabase with fallback to defaults
 */
export async function fetchBooksAndConfig() {
  let books = null;
  let config = null;

  // 1. Try querying native 'books' table
  try {
    const { data: booksDataRows, error: booksErr } = await supabase
      .from('books')
      .select('*')
      .order('display_order', { ascending: true });

    if (!booksErr && booksDataRows && booksDataRows.length > 0) {
      books = booksDataRows.map(dbToBook);
    }
  } catch (err) {
    // If table doesn't exist, proceed to settings fallback
  }

  // 2. Query settings table for custom filter configuration and/or bookshelf_data
  try {
    const { data: settingsRows, error: settingsErr } = await supabase
      .from('settings')
      .select('key, value')
      .in('key', ['bookshelf_config', 'bookshelf_data']);

    if (!settingsErr && settingsRows) {
      const configRow = settingsRows.find(r => r.key === 'bookshelf_config');
      if (configRow?.value) {
        config = {
          ...DEFAULT_BOOKSHELF_CONFIG,
          ...configRow.value
        };
      }

      // If 'books' table had no data or does not exist, use settings.bookshelf_data
      if (!books || books.length === 0) {
        const booksRow = settingsRows.find(r => r.key === 'bookshelf_data');
        if (booksRow?.value && Array.isArray(booksRow.value) && booksRow.value.length > 0) {
          books = booksRow.value.map((b, idx) => ({
            ...b,
            displayOrder: typeof b.displayOrder === 'number' ? b.displayOrder : idx
          }));
        }
      }
    }
  } catch (err) {
    // Proceed to default data
  }

  // 3. Fallback to default books and default filter configuration
  if (!books || books.length === 0) {
    books = booksData.map((b, idx) => ({
      ...b,
      displayOrder: idx
    }));
  }

  if (!config) {
    config = { ...DEFAULT_BOOKSHELF_CONFIG };
  }

  return { books, config };
}

/**
 * Save (insert or update) a book in Supabase with dual-persistence
 */
export async function saveBook(bookData, isEditing, currentBooks = []) {
  const book = {
    ...bookData,
    id: bookData.id || bookData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    rating: Number(bookData.rating) || 5,
    spotlight: bookData.spotlight !== undefined ? Boolean(bookData.spotlight) : true,
    isUrdu: Boolean(bookData.isUrdu),
    spineWidth: bookData.spineWidth ? (bookData.spineWidth.endsWith('px') ? bookData.spineWidth : `${bookData.spineWidth}px`) : '38px',
    displayOrder: typeof bookData.displayOrder === 'number' ? bookData.displayOrder : (isEditing ? 0 : currentBooks.length)
  };

  // Attempt write to public.books table
  try {
    const dbRow = bookToDb(book, book.displayOrder);
    await supabase.from('books').upsert(dbRow);
  } catch (err) {
    // Table may not exist yet
  }

  // Sync to settings.bookshelf_data
  const updatedList = isEditing
    ? currentBooks.map(b => b.id === book.id ? book : b)
    : [...currentBooks.filter(b => b.id !== book.id), book];

  const { error: settingsError } = await supabase.from('settings').upsert({
    key: 'bookshelf_data',
    value: updatedList,
    updated_at: new Date().toISOString()
  });

  if (settingsError) {
    console.warn('Could not update settings.bookshelf_data:', settingsError.message);
  }

  return { book, books: updatedList };
}

/**
 * Delete a book from Supabase
 */
export async function deleteBook(bookId, currentBooks = []) {
  // Attempt delete from public.books
  try {
    await supabase.from('books').delete().eq('id', bookId);
  } catch (err) {
    // Table may not exist
  }

  // Sync to settings.bookshelf_data
  const updatedList = currentBooks.filter(b => b.id !== bookId);
  const { error: settingsError } = await supabase.from('settings').upsert({
    key: 'bookshelf_data',
    value: updatedList,
    updated_at: new Date().toISOString()
  });

  if (settingsError) {
    console.warn('Could not update settings.bookshelf_data on delete:', settingsError.message);
  }

  return updatedList;
}

/**
 * Save filter configuration to Supabase
 */
export async function saveFilterConfig(config) {
  const { error } = await supabase.from('settings').upsert({
    key: 'bookshelf_config',
    value: config,
    updated_at: new Date().toISOString()
  });

  if (error) throw error;
  return config;
}

/**
 * Seed initial 15 books into Supabase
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
  const { error } = await supabase.from('settings').upsert({
    key: 'bookshelf_data',
    value: booksToSeed,
    updated_at: new Date().toISOString()
  });

  if (error) throw error;

  // Also seed default config if missing
  await supabase.from('settings').upsert({
    key: 'bookshelf_config',
    value: DEFAULT_BOOKSHELF_CONFIG,
    updated_at: new Date().toISOString()
  });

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
