create extension if not exists "pgcrypto";

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) > 0),
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','admin','member')),
  created_at timestamptz not null default now(),
  unique(workspace_id, user_id)
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  title text not null check (char_length(title) > 0),
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.course_sections (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null check (char_length(title) > 0),
  position int not null check (position > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(course_id, position)
);

create table if not exists public.content_nodes (
  id uuid primary key default gen_random_uuid(),
  course_section_id uuid not null references public.course_sections(id) on delete cascade,
  parent_id uuid references public.content_nodes(id) on delete cascade,
  node_type text not null check (node_type in ('root','heading','text_block')),
  title text,
  position int not null check (position > 0),
  depth int not null check (depth >= 0),
  flashcard_status text not null default 'not_created' check (flashcard_status in ('not_created','pending','not_needed')),
  appendix_status text not null default 'not_created' check (appendix_status in ('not_created','pending','not_needed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(course_section_id, parent_id, position)
);

create table if not exists public.text_block_data (
  node_id uuid primary key references public.content_nodes(id) on delete cascade,
  plain_text text not null default '',
  paragraphs_json jsonb not null default '[]'::jsonb,
  language_code text,
  char_count int not null default 0,
  word_count int not null default 0,
  sentence_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_node_ui_state (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  node_id uuid not null references public.content_nodes(id) on delete cascade,
  is_collapsed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique(user_id, node_id)
);

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.courses enable row level security;
alter table public.course_sections enable row level security;
alter table public.content_nodes enable row level security;
alter table public.text_block_data enable row level security;
alter table public.user_node_ui_state enable row level security;

create or replace function public.is_workspace_member(_workspace_id uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = _workspace_id and wm.user_id = auth.uid()
  );
$$;

create policy "workspace member can read workspaces" on public.workspaces
for select using (public.is_workspace_member(id));
create policy "workspace owner can insert workspace" on public.workspaces
for insert with check (owner_user_id = auth.uid());
create policy "workspace owner can update workspace" on public.workspaces
for update using (owner_user_id = auth.uid());

create policy "workspace members can read members" on public.workspace_members
for select using (public.is_workspace_member(workspace_id));
create policy "owner manage members" on public.workspace_members
for all using (
  exists (
    select 1 from public.workspaces w where w.id = workspace_id and w.owner_user_id = auth.uid()
  )
) with check (
  exists (
    select 1 from public.workspaces w where w.id = workspace_id and w.owner_user_id = auth.uid()
  )
);

create policy "workspace members access courses" on public.courses
for select using (public.is_workspace_member(workspace_id));
create policy "workspace members mutate courses" on public.courses
for all using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "workspace members access sections" on public.course_sections
for all using (
  exists (
    select 1 from public.courses c where c.id = course_id and public.is_workspace_member(c.workspace_id)
  )
) with check (
  exists (
    select 1 from public.courses c where c.id = course_id and public.is_workspace_member(c.workspace_id)
  )
);

create policy "workspace members access nodes" on public.content_nodes
for all using (
  exists (
    select 1
    from public.course_sections s
    join public.courses c on c.id = s.course_id
    where s.id = course_section_id and public.is_workspace_member(c.workspace_id)
  )
) with check (
  exists (
    select 1
    from public.course_sections s
    join public.courses c on c.id = s.course_id
    where s.id = course_section_id and public.is_workspace_member(c.workspace_id)
  )
);

create policy "workspace members access text data" on public.text_block_data
for all using (
  exists (
    select 1
    from public.content_nodes n
    join public.course_sections s on s.id = n.course_section_id
    join public.courses c on c.id = s.course_id
    where n.id = node_id and public.is_workspace_member(c.workspace_id)
  )
) with check (
  exists (
    select 1
    from public.content_nodes n
    join public.course_sections s on s.id = n.course_section_id
    join public.courses c on c.id = s.course_id
    where n.id = node_id and public.is_workspace_member(c.workspace_id)
  )
);

create policy "user owns ui state" on public.user_node_ui_state
for all using (user_id = auth.uid()) with check (user_id = auth.uid());
