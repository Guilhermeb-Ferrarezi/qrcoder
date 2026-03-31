create extension if not exists pgcrypto;

create table if not exists public.qr_destinations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  kind text not null check (kind in ('link', 'image')),
  title text,
  target_url text,
  image_key text,
  mime_type text,
  original_filename text,
  created_at timestamptz not null default timezone('utc', now()),
  constraint qr_destinations_kind_payload_check check (
    (
      kind = 'link'
      and target_url is not null
      and image_key is null
    )
    or (
      kind = 'image'
      and target_url is null
      and image_key is not null
    )
  )
);

create index if not exists qr_destinations_created_at_idx
  on public.qr_destinations (created_at desc);
