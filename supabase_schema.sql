-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create user_settings table
create table public.user_settings (
  user_id uuid references auth.users not null primary key,
  qa_name text default 'Keiner Valera',
  support_hours text default '00:00:00',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create advisors table
create table public.advisors (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, name)
);

-- Create audits table
create table public.audits (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  advisor_name text not null,
  date date not null,
  score numeric not null,
  critical_error boolean default false,
  observations text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create time_entries table
create table public.time_entries (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  description text not null,
  duration_minutes integer not null,
  date date not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Set up Row Level Security (RLS)
alter table public.user_settings enable row level security;
alter table public.advisors enable row level security;
alter table public.audits enable row level security;
alter table public.time_entries enable row level security;

-- Create policies for user_settings
create policy "Users can view own settings"
  on public.user_settings for select
  using ( auth.uid() = user_id );

create policy "Users can insert own settings"
  on public.user_settings for insert
  with check ( auth.uid() = user_id );

create policy "Users can update own settings"
  on public.user_settings for update
  using ( auth.uid() = user_id );

-- Create policies for advisors
create policy "Users can view own advisors"
  on public.advisors for select
  using ( auth.uid() = user_id );

create policy "Users can insert own advisors"
  on public.advisors for insert
  with check ( auth.uid() = user_id );

create policy "Users can update own advisors"
  on public.advisors for update
  using ( auth.uid() = user_id );

create policy "Users can delete own advisors"
  on public.advisors for delete
  using ( auth.uid() = user_id );

-- Create policies for audits
create policy "Users can view own audits"
  on public.audits for select
  using ( auth.uid() = user_id );

create policy "Users can insert own audits"
  on public.audits for insert
  with check ( auth.uid() = user_id );

create policy "Users can update own audits"
  on public.audits for update
  using ( auth.uid() = user_id );

create policy "Users can delete own audits"
  on public.audits for delete
  using ( auth.uid() = user_id );

-- Create policies for time_entries
create policy "Users can view own time entries"
  on public.time_entries for select
  using ( auth.uid() = user_id );

create policy "Users can insert own time entries"
  on public.time_entries for insert
  with check ( auth.uid() = user_id );

create policy "Users can update own time entries"
  on public.time_entries for update
  using ( auth.uid() = user_id );

create policy "Users can delete own time entries"
  on public.time_entries for delete
  using ( auth.uid() = user_id );
