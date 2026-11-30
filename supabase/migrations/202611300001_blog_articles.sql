create extension if not exists pgcrypto;
create table if not exists public.blog_articles (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 slug text not null unique,
 excerpt text not null default '',
 content text not null,
 category text not null default 'Healthcare',
 featured_image text,
 seo_title text not null default '',
 seo_description text not null default '',
 status text not null default 'draft' check(status in ('draft','published')),
 author text not null check(author in ('uday','nagireddy')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 published_at timestamptz
);
create index if not exists blog_articles_status_published_idx on public.blog_articles(status,published_at desc);
alter table public.blog_articles enable row level security;
-- No public table policies: all reads/writes go through server routes.
-- The server uses SUPABASE_SERVICE_ROLE_KEY; never expose it to browser code.
