import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

// Resolve current directory for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper to manually parse env variables from .env.local
const rootDir = path.resolve(__dirname, '../../');
const envPath = path.resolve(rootDir, '.env.local');

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split(/\r?\n/).forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      const key = match[1];
      let value = match[2] || '';
      if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
      else if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
      process.env[key] = value;
    }
  });
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Use service role key if available for seeding, fallback to publishable
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

if (!supabaseUrl || !supabaseKey) {
  console.error('Error: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are required in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Import mock data dynamically
const mockDataPath = path.resolve(__dirname, 'mockData.js');
// Read mockData file to dynamically import or parse it
const { mockProjects, mockArticles, secretArticle, mockPhotos } = await import(`file://${mockDataPath}`);

const BUCKET_NAME = 'portfolio';

async function setupStorage() {
  console.log(`Setting up storage bucket '${BUCKET_NAME}'...`);
  
  // Try to create the bucket if it doesn't exist (only works with service_role, handles error gracefully)
  const { data: buckets, error: getBucketsError } = await supabase.storage.listBuckets();
  if (getBucketsError) {
    console.warn(`Note: Could not check/list buckets: ${getBucketsError.message}. Continuing...`);
  } else {
    const exists = buckets.some(b => b.name === BUCKET_NAME);
    if (!exists) {
      const { error: createError } = await supabase.storage.createBucket(BUCKET_NAME, {
        public: true,
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp', 'audio/mpeg', 'audio/mp3'],
      });
      if (createError) {
        console.warn(`Note: Could not create bucket: ${createError.message}. Ensure it is created manually in Supabase Console.`);
      } else {
        console.log(`Bucket '${BUCKET_NAME}' created successfully.`);
      }
    } else {
      console.log(`Bucket '${BUCKET_NAME}' already exists.`);
    }
  }
}

async function uploadPhotos() {
  console.log('Uploading photos to Supabase Storage...');
  const uploadedUrls = {};

  for (const photo of mockPhotos) {
    const fileName = path.basename(photo.src); // e.g. '1.png'
    const localFilePath = path.resolve(rootDir, 'public', 'photos', fileName);

    if (!fs.existsSync(localFilePath)) {
      console.warn(`Local file not found: ${localFilePath}`);
      continue;
    }

    const fileBuffer = fs.readFileSync(localFilePath);
    const storagePath = `photos/${fileName}`;

    console.log(`Uploading ${fileName} -> bucket:${BUCKET_NAME}/${storagePath}...`);
    
    // Upload file
    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(storagePath, fileBuffer, {
        contentType: 'image/png',
        upsert: true
      });

    if (uploadError) {
      console.error(`Failed to upload ${fileName}:`, uploadError.message);
      console.log('Ensure you have configured public access and policies for uploads, or added SUPABASE_SERVICE_ROLE_KEY in .env.local');
    } else {
      // Get Public URL
      const { data: { publicUrl } } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(storagePath);
      
      console.log(`Success! Public URL: ${publicUrl}`);
      uploadedUrls[photo.src] = publicUrl;
    }
  }

  return uploadedUrls;
}

async function seedDatabase(uploadedUrls) {
  console.log('Seeding database tables...');

  // 1. Seed Projects
  console.log('Seeding projects...');
  for (const project of mockProjects) {
    const { error } = await supabase.from('projects').upsert({
      id: project.id,
      title: project.title,
      description: project.description,
      url: project.url,
      tags: project.tags,
      bg_class: project.bgClass,
      accent_color: project.accentColor
    });
    if (error) {
      console.error(`Error inserting project ${project.title}:`, error.message);
    }
  }

  // 2. Seed Articles
  console.log('Seeding articles...');
  for (const article of mockArticles) {
    const { error } = await supabase.from('articles').upsert({
      id: article.id,
      title: article.title,
      description: article.description,
      content: article.content,
      content_markdown: article.content_markdown || article.content || '',
      featured_image_url: article.featured_image_url || null,
      stickers_json: article.stickers_json || [],
      font_settings: article.font_settings || { type: null },
      background_settings: article.background_settings || { type: null },
      published_at: new Date(article.published_at).toISOString()
    });
    if (error) {
      console.error(`Error inserting article ${article.title}:`, error.message);
    }
  }

  // 3. Seed Secret Article (in settings table)
  console.log('Seeding settings (secret article)...');
  const { error: settingsError } = await supabase.from('settings').upsert({
    key: 'secret_article',
    value: secretArticle
  });
  if (settingsError) {
    console.error('Error inserting secret article setting:', settingsError.message);
  }

  // 4. Seed Photos
  console.log('Seeding photos...');
  for (let idx = 0; idx < mockPhotos.length; idx++) {
    const photo = mockPhotos[idx];
    const publicUrl = uploadedUrls[photo.src] || photo.src; // Fallback to local path if upload failed
    
    // We try to match by title to avoid infinite inserts if UUID changes
    const { error } = await supabase.from('photos').upsert({
      src: publicUrl,
      title: photo.title,
      display_order: idx + 1
    }, {
      onConflict: 'src' // If we put a unique constraint on src
    });
    
    if (error) {
      // If we don't have a unique constraint, let's just insert
      const { error: insertError } = await supabase.from('photos').insert({
        src: publicUrl,
        title: photo.title,
        display_order: idx + 1
      });
      if (insertError) {
        console.error(`Error inserting photo ${photo.title}:`, insertError.message);
      }
    }
  }

  console.log('Database seeding complete!');
}

async function run() {
  try {
    await setupStorage();
    const uploadedUrls = await uploadPhotos();
    await seedDatabase(uploadedUrls);
    console.log('Seeding script completed successfully.');
  } catch (err) {
    console.error('Fatal error during seeding:', err);
  }
}

run();
