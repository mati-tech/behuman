-- BeHuman user data schema. Apply locally first; do not run against hosted projects without owner approval.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Untitled',
  content text not null default '',
  language text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint documents_title_length check (char_length(title) <= 120),
  constraint documents_content_length check (char_length(content) <= 100000)
);

create index if not exists documents_user_updated_idx on public.documents(user_id, updated_at desc);

alter table public.profiles enable row level security;
alter table public.documents enable row level security;

create policy "Users can view their own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Users can insert their own profile" on public.profiles
  for insert with check (auth.uid() = id);
create policy "Users can update their own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users can read their own documents" on public.documents
  for select using (auth.uid() = user_id);
create policy "Users can create their own documents" on public.documents
  for insert with check (auth.uid() = user_id);
create policy "Users can update their own documents" on public.documents
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete their own documents" on public.documents
  for delete using (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values ('user-files', 'user-files', false)
on conflict (id) do nothing;

create policy "Users can read files in their own folder" on storage.objects
  for select using (bucket_id = 'user-files' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Users can upload files to their own folder" on storage.objects
  for insert with check (bucket_id = 'user-files' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Users can update files in their own folder" on storage.objects
  for update using (bucket_id = 'user-files' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'user-files' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Users can delete files in their own folder" on storage.objects
  for delete using (bucket_id = 'user-files' and (storage.foldername(name))[1] = auth.uid()::text);
