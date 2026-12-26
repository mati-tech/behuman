-- Neon Auth owns identity and sessions in neon_auth; application data lives in public.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS public.documents (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text NOT NULL,
 title text NOT NULL DEFAULT 'Untitled', content text NOT NULL DEFAULT '',
 language text NOT NULL DEFAULT 'en', created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT documents_title_length CHECK (char_length(title)<=120),
 CONSTRAINT documents_content_length CHECK (char_length(content)<=100000)
);
CREATE INDEX IF NOT EXISTS documents_user_updated_idx ON public.documents(user_id,updated_at DESC);
CREATE TABLE IF NOT EXISTS public.user_files (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text NOT NULL,
 object_key text NOT NULL UNIQUE, file_name text NOT NULL, content_type text NOT NULL,
 size_bytes bigint NOT NULL CHECK (size_bytes>0 AND size_bytes<=10485760),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS user_files_user_created_idx ON public.user_files(user_id,created_at DESC);
-- All reads/writes are server-side, authenticated with Neon Auth and scoped by user_id.
