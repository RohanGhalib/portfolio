-- ==============================================================================
-- SUPABASE SCHEMA FOR BOOKSHELF & READING ROOM
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard/project/_/sql)
-- ==============================================================================

-- 1. Create books table if not exists
CREATE TABLE IF NOT EXISTS public.books (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    spine_title TEXT,
    author TEXT NOT NULL,
    short_author TEXT,
    category TEXT NOT NULL DEFAULT 'Philosophy',
    year TEXT DEFAULT '2024',
    rating INTEGER DEFAULT 5,
    status TEXT DEFAULT 'Recommended',
    quote TEXT,
    notes TEXT,
    is_urdu BOOLEAN DEFAULT FALSE,
    spotlight BOOLEAN DEFAULT TRUE,
    cover_url TEXT,
    spine_url TEXT,
    spine_color TEXT DEFAULT '#810100',
    spine_text_color TEXT DEFAULT '#EDEBDD',
    spine_width TEXT DEFAULT '38px',
    accent_bg TEXT,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;

-- 3. RLS Policies: Anyone can view books, only authenticated admins can insert/update/delete
CREATE POLICY "Public can read books" 
    ON public.books 
    FOR SELECT 
    USING (true);

CREATE POLICY "Authenticated users can insert books" 
    ON public.books 
    FOR INSERT 
    TO authenticated 
    WITH CHECK (true);

CREATE POLICY "Authenticated users can update books" 
    ON public.books 
    FOR UPDATE 
    TO authenticated 
    USING (true);

CREATE POLICY "Authenticated users can delete books" 
    ON public.books 
    FOR DELETE 
    TO authenticated 
    USING (true);

-- 4. Create an index on display_order and category for fast querying
CREATE INDEX IF NOT EXISTS idx_books_order ON public.books(display_order ASC);
CREATE INDEX IF NOT EXISTS idx_books_category ON public.books(category);

-- 5. Storage policies for portfolio bucket (books/ path)
-- Note: If your portfolio bucket is already public, public reads will succeed automatically.
-- To enable uploads for authenticated users into 'portfolio' bucket:
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND schemaname = 'storage' 
        AND policyname = 'Authenticated users can upload bookshelf assets'
    ) THEN
        CREATE POLICY "Authenticated users can upload bookshelf assets" 
            ON storage.objects 
            FOR INSERT 
            TO authenticated 
            WITH CHECK (bucket_id = 'portfolio');
    END IF;
END $$;

-- 6. Allow authenticated admin to update settings table
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'settings' 
        AND schemaname = 'public' 
        AND policyname = 'Authenticated users can manage settings'
    ) THEN
        CREATE POLICY "Authenticated users can manage settings" 
            ON public.settings 
            FOR ALL 
            TO authenticated 
            USING (true) 
            WITH CHECK (true);
    END IF;
END $$;
