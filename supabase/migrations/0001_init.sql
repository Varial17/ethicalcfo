-- ClickUp Task Dashboard schema
-- Run this in the Supabase SQL editor for your project, or via `supabase db push`.

create table if not exists tasks (
  task_id        text primary key,
  task_name      text not null,
  task_content   text,
  status         text,
  is_done        boolean not null default false,
  priority       integer,
  due_date       timestamptz,
  start_date     timestamptz,
  date_created   timestamptz,
  list_name      text,
  space_name     text,
  home_location  text,
  parent_id      text,
  time_estimated integer,
  time_spent     integer,
  task_link      text,
  imported_at    timestamptz not null default now()
);

create index if not exists tasks_list_name_idx on tasks (list_name);
create index if not exists tasks_due_date_idx  on tasks (due_date);
create index if not exists tasks_is_done_idx   on tasks (is_done);
create index if not exists tasks_status_idx    on tasks (status);
create index if not exists tasks_space_name_idx on tasks (space_name);

create table if not exists task_assignees (
  task_id  text not null references tasks(task_id) on delete cascade,
  assignee text not null,
  primary key (task_id, assignee)
);

create index if not exists task_assignees_assignee_idx on task_assignees (assignee);

-- v1 has no auth: open read access, only the service-role key writes.
-- These policies make the open read explicit; the dashboard uses the anon key.
alter table tasks enable row level security;
alter table task_assignees enable row level security;

drop policy if exists "tasks read" on tasks;
create policy "tasks read" on tasks for select using (true);

drop policy if exists "task_assignees read" on task_assignees;
create policy "task_assignees read" on task_assignees for select using (true);
