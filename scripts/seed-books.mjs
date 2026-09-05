import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Read .env.local
const envPath = path.join(rootDir, '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');

const getEnv = (key) => {
  const m = envContent.match(new RegExp(`^${key}=(.*)$`, 'm'));
  return m ? m[1].trim().replace(/^['"]|['"]$/g, '') : null;
};

const supabaseUrl = getEnv('NEXT_PUBLIC_SUPABASE_URL');
const serviceRoleKey = getEnv('SUPABASE_SERVICE_ROLE_KEY');
const anonKey = getEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY') || getEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
const supabaseKey = serviceRoleKey || anonKey;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase URL or Key in .env.local');
  process.exit(1);
}

console.log('Using Supabase URL:', supabaseUrl);
console.log('Using Key type:', serviceRoleKey ? 'SERVICE_ROLE_KEY' : 'ANON/PUBLISHABLE KEY');

const supabase = createClient(supabaseUrl, supabaseKey);

// Import booksData
const booksDataModule = await import('../src/lib/booksData.js');
const booksData = booksDataModule.booksData;

const DEFAULT_BOOKSHELF_CONFIG = {
  primaryFilterLabel: 'Top',
  primaryFilterBehavior: 'spotlight',
  categories: ['Design & Art', 'Software Craft', 'Philosophy', 'Urdu Literature']
};

function bookToDb(book, order = 0) {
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

async function seed() {
  console.log(`Preparing to seed ${booksData.length} books...`);

  // 1. Try seeding to public.books
  try {
    const rows = booksData.map((b, idx) => bookToDb(b, idx));
    const { data: booksResult, error: booksError } = await supabase.from('books').upsert(rows);
    if (booksError) {
      console.log('public.books table upsert notice:', booksError.message);
    } else {
      console.log('Successfully upserted books into public.books table!');
    }
  } catch (err) {
    console.log('public.books table not available:', err.message);
  }

  // 2. Seed to settings table (bookshelf_data)
  console.log('Upserting bookshelf_data into settings table...');
  const { error: dataError } = await supabase.from('settings').upsert({
    key: 'bookshelf_data',
    value: booksData
  });

  if (dataError) {
    console.error('Error seeding settings.bookshelf_data:', dataError);
    process.exit(1);
  }
  console.log('Successfully seeded bookshelf_data into settings!');

  // 3. Seed to settings table (bookshelf_config)
  console.log('Upserting bookshelf_config into settings table...');
  const { error: configError } = await supabase.from('settings').upsert({
    key: 'bookshelf_config',
    value: DEFAULT_BOOKSHELF_CONFIG
  });

  if (configError) {
    console.error('Error seeding settings.bookshelf_config:', configError);
    process.exit(1);
  }
  console.log('Successfully seeded bookshelf_config into settings!');

  // 4. Verification read
  const { data: verifyData, error: verifyError } = await supabase
    .from('settings')
    .select('key, value')
    .in('key', ['bookshelf_data', 'bookshelf_config']);

  if (verifyError) {
    console.error('Verification query failed:', verifyError.message);
  } else {
    console.log('Verification succeeded! Found keys in settings:');
    verifyData.forEach(row => {
      if (row.key === 'bookshelf_data') {
        console.log(`- ${row.key}: ${Array.isArray(row.value) ? row.value.length + ' books' : typeof row.value}`);
      } else {
        console.log(`- ${row.key}:`, JSON.stringify(row.value));
      }
    });
  }

  console.log('All seeding operations completed successfully.');
}

seed().catch(err => {
  console.error('Fatal seed error:', err);
  process.exit(1);
});
