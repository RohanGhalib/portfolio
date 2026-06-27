import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import sharp from 'sharp';

export async function POST(request) {
  try {
    const { url, articleId } = await request.json();

    if (!url || !articleId) {
      return NextResponse.json({ error: 'Missing url or articleId' }, { status: 400 });
    }

    // 1. Authenticate with Supabase using client's JWT to match user's session
    const authHeader = request.headers.get('Authorization');
    const token = authHeader ? authHeader.replace('Bearer ', '') : null;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json({ error: 'Supabase environment variables missing' }, { status: 500 });
    }

    const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false },
      global: {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      },
    });

    // Enforce authorization checks via Supabase auth API
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 });
    }

    // 2. Fetch the remote image
    const response = await fetch(url);
    if (!response.ok) {
      return NextResponse.json({ error: `Failed to fetch image from URL: ${response.statusText}` }, { status: 400 });
    }

    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.startsWith('image/')) {
      return NextResponse.json({ error: 'URL did not resolve to a valid image' }, { status: 400 });
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 3. Process image with sharp: resize to max 1600px width and convert to WebP
    let processedBuffer;
    let metadata;
    try {
      const sharpImg = sharp(buffer);
      metadata = await sharpImg.metadata();
      
      let pipeline = sharpImg;
      if (metadata.width > 1600) {
        pipeline = pipeline.resize({ width: 1600 });
      }
      processedBuffer = await pipeline.webp({ quality: 85 }).toBuffer();
    } catch (sharpErr) {
      console.error('Sharp processing error:', sharpErr);
      return NextResponse.json({ error: 'Failed to process image with sharp' }, { status: 500 });
    }

    // 4. Upload to Supabase Storage
    const fileName = `stickers/rehosted-${Date.now()}-${Math.random().toString(36).substring(2, 9)}.webp`;
    const filePath = `articles/${articleId}/${fileName}`;

    const { data, error: uploadError } = await supabaseClient.storage
      .from('portfolio')
      .upload(filePath, processedBuffer, {
        contentType: 'image/webp',
        upsert: true,
      });

    if (uploadError) {
      console.error('Storage Upload Error:', uploadError);
      return NextResponse.json({ error: `Upload to storage failed: ${uploadError.message}` }, { status: 500 });
    }

    // 5. Get public URL
    const { data: { publicUrl } } = supabaseClient.storage
      .from('portfolio')
      .getPublicUrl(filePath);

    return NextResponse.json({ publicUrl });
  } catch (error) {
    console.error('Rehost image endpoint error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
