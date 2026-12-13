-- PaperGen AI cloud history and per-user generation quotas.
create table if not exists public.paper_generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'PaperGen AI',
  grade text not null default '',
  subject text,
  language text not null check (language in ('Sinhala', 'English', 'Tamil')),
  paper_type text not null check (paper_type in ('Mixed', 'MCQ', 'Short answers', 'Structured')),
  question_count integer not null check (question_count between 1 and 100),
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard', 'Advanced', 'Mixed')),
  duration_minutes integer not null check (duration_minutes between 5 and 300),
  total_marks integer not null check (total_marks between 1 and 500),
  include_answers boolean not null default true,
  paper_text text not null,
  created_at timestamptz not null default now()
);

create index if not exists paper_generations_user_created_idx
  on public.paper_generations (user_id, created_at desc);

alter table public.paper_generations enable row level security;

drop policy if exists "Users can read their own papers" on public.paper_generations;
create policy "Users can read their own papers"
  on public.paper_generations for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can delete their own papers" on public.paper_generations;
create policy "Users can delete their own papers"
  on public.paper_generations for delete
  to authenticated
  using (auth.uid() = user_id);

-- Inserts are performed only by the Edge Function after validating the session,
-- source PDF, and per-user hourly quota. Clients cannot insert or update rows.
revoke insert, update on public.paper_generations from anon, authenticated;
grant select, delete on public.paper_generations to authenticated;
