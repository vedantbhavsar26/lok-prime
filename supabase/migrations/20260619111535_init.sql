-- =====================================================================
-- Lok Prime News Portal — initial schema
-- =====================================================================

-- ---------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------
create extension if not exists "pgcrypto";
create extension if not exists "unaccent";

-- Immutable wrapper around unaccent so it can be used in generated columns
create or replace function public.immutable_unaccent(text)
returns text
language sql
immutable
parallel safe
strict
as $$ select public.unaccent('public.unaccent', $1) $$;

-- ---------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------
create type public.user_role as enum ('visitor', 'editor', 'admin');
create type public.article_status as enum ('draft', 'published', 'archived');
create type public.article_language as enum ('gu', 'hi', 'en');
create type public.complaint_kind as enum ('complaint', 'news_tip');
create type public.complaint_status as enum ('new', 'in_review', 'resolved', 'rejected');

-- ---------------------------------------------------------------------
-- Utility: updated_at trigger
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Profiles (linked 1:1 to auth.users)
-- ---------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  full_name    text,
  email        text unique not null,
  role         public.user_role not null default 'visitor',
  avatar_url   text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Helper: current user role
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- New auth user → profile row
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.email)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------------
create table public.categories (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  name         text not null,
  name_gu      text,
  name_hi      text,
  description  text,
  sort_order   int not null default 0,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger categories_set_updated_at
before update on public.categories
for each row execute function public.set_updated_at();

create index categories_active_sort_idx on public.categories (is_active, sort_order);

-- ---------------------------------------------------------------------
-- Districts (Gujarat)
-- ---------------------------------------------------------------------
create table public.districts (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  name         text not null,
  name_gu      text,
  name_hi      text,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger districts_set_updated_at
before update on public.districts
for each row execute function public.set_updated_at();

create index districts_active_idx on public.districts (is_active);

-- ---------------------------------------------------------------------
-- Articles
-- ---------------------------------------------------------------------
create table public.articles (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,
  title           text not null,
  summary         text,
  body_markdown   text not null default '',
  cover_image_url text,
  language        public.article_language not null default 'en',
  status          public.article_status not null default 'draft',
  category_id     uuid references public.categories(id) on delete set null,
  district_id     uuid references public.districts(id) on delete set null,
  author_id       uuid references public.profiles(id) on delete set null,
  is_breaking     boolean not null default false,
  is_featured     boolean not null default false,
  view_count      int not null default 0,
  published_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create trigger articles_set_updated_at
before update on public.articles
for each row execute function public.set_updated_at();

create index articles_status_published_idx on public.articles (status, published_at desc);
create index articles_category_idx on public.articles (category_id, status, published_at desc);
create index articles_district_idx on public.articles (district_id, status, published_at desc);
create index articles_breaking_idx on public.articles (is_breaking, published_at desc) where is_breaking;
create index articles_featured_idx on public.articles (is_featured, published_at desc) where is_featured;
create index articles_language_idx on public.articles (language, status, published_at desc);

-- Full-text search column + index
alter table public.articles
  add column search_vector tsvector
  generated always as (
    setweight(to_tsvector('simple', public.immutable_unaccent(coalesce(title, ''))), 'A') ||
    setweight(to_tsvector('simple', public.immutable_unaccent(coalesce(summary, ''))), 'B') ||
    setweight(to_tsvector('simple', public.immutable_unaccent(coalesce(body_markdown, ''))), 'C')
  ) stored;

create index articles_search_idx on public.articles using gin (search_vector);

-- View counter (callable by anyone)
create or replace function public.increment_article_views(p_slug text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.articles
    set view_count = view_count + 1
    where slug = p_slug and status = 'published';
$$;

grant execute on function public.increment_article_views(text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- Citizen complaints / news tips
-- ---------------------------------------------------------------------
create table public.complaints (
  id           uuid primary key default gen_random_uuid(),
  kind         public.complaint_kind not null default 'complaint',
  status       public.complaint_status not null default 'new',
  full_name    text not null,
  email        text,
  phone        text,
  district_id  uuid references public.districts(id) on delete set null,
  subject      text not null,
  message      text not null,
  admin_notes  text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger complaints_set_updated_at
before update on public.complaints
for each row execute function public.set_updated_at();

create index complaints_status_idx on public.complaints (status, created_at desc);
create index complaints_kind_idx on public.complaints (kind, created_at desc);

-- ---------------------------------------------------------------------
-- Newsletter subscribers
-- ---------------------------------------------------------------------
create table public.newsletter_subscribers (
  id           uuid primary key default gen_random_uuid(),
  email        text not null unique,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger newsletter_subscribers_set_updated_at
before update on public.newsletter_subscribers
for each row execute function public.set_updated_at();

create index newsletter_active_idx on public.newsletter_subscribers (is_active, created_at desc);

-- =====================================================================
-- Privileges (RLS will further filter)
-- =====================================================================
grant usage on schema public to anon, authenticated;

grant select                         on public.categories             to anon, authenticated;
grant select, insert, update, delete on public.categories             to authenticated;

grant select                         on public.districts              to anon, authenticated;
grant select, insert, update, delete on public.districts              to authenticated;

grant select                         on public.articles               to anon, authenticated;
grant select, insert, update, delete on public.articles               to authenticated;

grant select, insert, update         on public.profiles               to authenticated;

grant insert                         on public.complaints             to anon, authenticated;
grant select, update, delete         on public.complaints             to authenticated;

grant insert                         on public.newsletter_subscribers to anon, authenticated;
grant select, update, delete         on public.newsletter_subscribers to authenticated;

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.profiles               enable row level security;
alter table public.categories             enable row level security;
alter table public.districts              enable row level security;
alter table public.articles               enable row level security;
alter table public.complaints             enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Profiles --------------------------------------------------------------
create policy "profiles_self_read" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_admin_read" on public.profiles
  for select using (public.current_user_role() = 'admin');

create policy "profiles_self_update" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

create policy "profiles_admin_update" on public.profiles
  for update using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- Categories ------------------------------------------------------------
create policy "categories_public_read" on public.categories
  for select using (is_active or public.current_user_role() in ('editor', 'admin'));

create policy "categories_staff_write" on public.categories
  for all using (public.current_user_role() in ('editor', 'admin'))
  with check (public.current_user_role() in ('editor', 'admin'));

-- Districts -------------------------------------------------------------
create policy "districts_public_read" on public.districts
  for select using (is_active or public.current_user_role() in ('editor', 'admin'));

create policy "districts_staff_write" on public.districts
  for all using (public.current_user_role() in ('editor', 'admin'))
  with check (public.current_user_role() in ('editor', 'admin'));

-- Articles --------------------------------------------------------------
create policy "articles_public_read_published" on public.articles
  for select using (status = 'published');

create policy "articles_staff_read_all" on public.articles
  for select using (public.current_user_role() in ('editor', 'admin'));

create policy "articles_staff_write" on public.articles
  for all using (public.current_user_role() in ('editor', 'admin'))
  with check (public.current_user_role() in ('editor', 'admin'));

-- Complaints ------------------------------------------------------------
-- Anyone (including anon) may submit a complaint.
create policy "complaints_public_insert" on public.complaints
  for insert with check (true);

create policy "complaints_admin_read" on public.complaints
  for select using (public.current_user_role() in ('editor', 'admin'));

create policy "complaints_admin_update" on public.complaints
  for update using (public.current_user_role() in ('editor', 'admin'))
  with check (public.current_user_role() in ('editor', 'admin'));

create policy "complaints_admin_delete" on public.complaints
  for delete using (public.current_user_role() = 'admin');

-- Newsletter ------------------------------------------------------------
create policy "newsletter_public_insert" on public.newsletter_subscribers
  for insert with check (true);

create policy "newsletter_admin_read" on public.newsletter_subscribers
  for select using (public.current_user_role() in ('editor', 'admin'));

create policy "newsletter_admin_update" on public.newsletter_subscribers
  for update using (public.current_user_role() in ('editor', 'admin'))
  with check (public.current_user_role() in ('editor', 'admin'));

create policy "newsletter_admin_delete" on public.newsletter_subscribers
  for delete using (public.current_user_role() = 'admin');

-- =====================================================================
-- Seed data
-- =====================================================================
insert into public.categories (slug, name, name_gu, name_hi, sort_order) values
  ('gujarat',       'Gujarat',       'ગુજરાત',         'गुजरात',           10),
  ('local',         'Local',         'સ્થાનિક',         'स्थानीय',           20),
  ('politics',      'Politics',      'રાજકારણ',         'राजनीति',          30),
  ('business',      'Business',      'વ્યવસાય',         'व्यवसाय',          40),
  ('education',     'Education',     'શિક્ષણ',          'शिक्षा',           50),
  ('crime',         'Crime',         'ગુનો',           'अपराध',            60),
  ('entertainment', 'Entertainment', 'મનોરંજન',        'मनोरंजन',          70),
  ('sports',        'Sports',        'રમતગમત',          'खेल',              80),
  ('health',        'Health',        'આરોગ્ય',          'स्वास्थ्य',         90),
  ('weather',       'Weather',       'હવામાન',          'मौसम',             100),
  ('national',      'National',      'રાષ્ટ્રીય',        'राष्ट्रीय',         110),
  ('international', 'International', 'આંતરરાષ્ટ્રીય',    'अंतर्राष्ट्रीय',     120)
on conflict (slug) do nothing;

insert into public.districts (slug, name, name_gu, name_hi) values
  ('ahmedabad',      'Ahmedabad',      'અમદાવાદ',       'अहमदाबाद'),
  ('amreli',         'Amreli',         'અમરેલી',         'अमरेली'),
  ('anand',          'Anand',          'આણંદ',          'आणंद'),
  ('aravalli',       'Aravalli',       'અરવલ્લી',        'अरावली'),
  ('banaskantha',    'Banaskantha',    'બનાસકાંઠા',      'बनासकांठा'),
  ('bharuch',        'Bharuch',        'ભરૂચ',          'भरूच'),
  ('bhavnagar',      'Bhavnagar',      'ભાવનગર',        'भावनगर'),
  ('botad',          'Botad',          'બોટાદ',          'बोटाद'),
  ('chhota-udaipur', 'Chhota Udaipur', 'છોટા ઉદેપુર',     'छोटा उदयपुर'),
  ('dahod',          'Dahod',          'દાહોદ',          'दाहोद'),
  ('dang',           'Dang',           'ડાંગ',           'डांग'),
  ('devbhoomi-dwarka', 'Devbhoomi Dwarka', 'દેવભૂમિ દ્વારકા', 'देवभूमि द्वारका'),
  ('gandhinagar',    'Gandhinagar',    'ગાંધીનગર',       'गांधीनगर'),
  ('gir-somnath',    'Gir Somnath',    'ગીર સોમનાથ',     'गिर सोमनाथ'),
  ('jamnagar',       'Jamnagar',       'જામનગર',        'जामनगर'),
  ('junagadh',       'Junagadh',       'જૂનાગઢ',         'जूनागढ़'),
  ('kheda',          'Kheda',          'ખેડા',           'खेड़ा'),
  ('kutch',          'Kutch',          'કચ્છ',           'कच्छ'),
  ('mahisagar',     'Mahisagar',      'મહીસાગર',         'महीसागर'),
  ('mehsana',        'Mehsana',        'મહેસાણા',        'मेहसाणा'),
  ('morbi',          'Morbi',          'મોરબી',          'मोरबी'),
  ('narmada',        'Narmada',        'નર્મદા',          'नर्मदा'),
  ('navsari',        'Navsari',        'નવસારી',         'नवसारी'),
  ('panchmahal',     'Panchmahal',     'પંચમહાલ',        'पंचमहाल'),
  ('patan',          'Patan',          'પાટણ',           'पाटन'),
  ('porbandar',      'Porbandar',      'પોરબંદર',         'पोरबंदर'),
  ('rajkot',         'Rajkot',         'રાજકોટ',          'राजकोट'),
  ('sabarkantha',    'Sabarkantha',    'સાબરકાંઠા',       'साबरकांठा'),
  ('surat',          'Surat',          'સુરત',           'सूरत'),
  ('surendranagar',  'Surendranagar',  'સુરેન્દ્રનગર',     'सुरेंद्रनगर'),
  ('tapi',           'Tapi',           'તાપી',           'तापी'),
  ('vadodara',       'Vadodara',       'વડોદરા',         'वडोदरा'),
  ('valsad',         'Valsad',         'વલસાડ',          'वलसाड')
on conflict (slug) do nothing;
