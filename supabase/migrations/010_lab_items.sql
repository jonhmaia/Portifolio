begin;

-- The current confirmed CMS accounts can edit the lab. New logins need an explicit grant.
create table public.lab_editors (
  user_id uuid primary key references auth.users on delete cascade
);
alter table public.lab_editors enable row level security;
revoke all on public.lab_editors from anon, authenticated;
grant select on public.lab_editors to authenticated;
create policy "Read own lab membership" on public.lab_editors for select to authenticated
  using (user_id = (select auth.uid()));
insert into public.lab_editors (user_id)
select id from auth.users where email_confirmed_at is not null and not is_anonymous and deleted_at is null;

create table public.lab_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('repository','skill','tool','experiment')),
  title text not null check (char_length(trim(title)) between 1 and 90),
  title_en text not null default '',
  summary text not null check (char_length(trim(summary)) between 1 and 600),
  summary_en text not null default '',
  tags text[] not null default '{}',
  result text not null default '',
  result_en text not null default '',
  command text not null default '',
  repository_url text not null default '' check (repository_url = '' or repository_url ~ '^https://[^[:space:]]+$'),
  demo_url text not null default '' check (demo_url = '' or demo_url ~ '^https://[^[:space:]]+$'),
  image_url text not null default '' check (image_url = '' or image_url ~ '^https://[^[:space:]]+$'),
  download_url text not null default '' check (
    download_url = '' or download_url ~ '^https://[^[:space:]]+$'
    or download_url ~ '^/(api/laboratorio/download|laboratorio)/[a-zA-Z0-9_-]+\.zip$'
  ),
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.lab_items enable row level security;
revoke all on public.lab_items from anon, authenticated;
grant select on public.lab_items to anon;
grant select,insert,update,delete on public.lab_items to authenticated;
create policy "Read published lab entries" on public.lab_items for select to anon, authenticated
  using (is_published);
create policy "Curate lab" on public.lab_items for all to authenticated
  using ((select exists (select 1 from public.lab_editors)))
  with check ((select exists (select 1 from public.lab_editors)));

-- Direct uploads avoid the serverless request limit. Draft ZIPs stay private.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('lab-files','lab-files',false,26214400,array['application/zip']);
create policy "Manage lab archives" on storage.objects for all to authenticated
  using (bucket_id = 'lab-files' and (select exists (select 1 from public.lab_editors)))
  with check (bucket_id = 'lab-files' and (select exists (select 1 from public.lab_editors)));
create policy "Read released lab archives" on storage.objects for select to anon, authenticated
  using (bucket_id = 'lab-files' and exists (
    select 1 from public.lab_items i
    where i.is_published and i.download_url = '/api/laboratorio/download/' || storage.objects.name
  ));

insert into public.lab_items
(kind, title, title_en, summary, summary_en, tags, repository_url, download_url, result, result_en, display_order, is_published)
values
('skill','Portfolio Project Analyzer','',
 'Lê um repositório Git e prepara em português o título, o resumo e a descrição técnica para o seu portfólio.',
 'Reads a Git repository and drafts a title, summary and technical description in Brazilian Portuguese for your portfolio.',
 array['Codex','Markdown'],'https://github.com/jonhmaia/Portifolio/tree/master/.agents/skills/portfolio-project-analyzer',
 '/laboratorio/portfolio-project-analyzer.zip',
 E'# Kanbot\n\nUm quadro para acompanhar vários projetos.\n\nCada equipe define as etapas do próprio fluxo. O quadro geral reúne as tarefas de todos os projetos em uma única visão.\n\nTecnologias · React, Tailwind CSS e Supabase',
 E'# Kanbot\n\nUm quadro para acompanhar vários projetos.\n\nCada equipe define as etapas do próprio fluxo. O quadro geral reúne as tarefas de todos os projetos em uma única visão.\n\nTecnologias · React, Tailwind CSS e Supabase',
 10,true),
('repository','Kanbot','',
 'Organize cada projeto em um quadro Kanban próprio e acompanhe as tarefas de todos eles em uma única tela.',
 'Set up a Kanban board for each project and track tasks across all your boards in one place.',
 array['React','Supabase','Tailwind CSS'],'https://github.com/jonhmaia/Kanbot','','','',20,true),
('tool','Conjuntos em C','Sets in C',
 'Uma biblioteca em C para calcular uniões, interseções e diferenças entre conjuntos de números inteiros.',
 'A C library for computing unions, intersections and differences between sets of integers.',
 array['C','Algoritmos'],'https://github.com/jonhmaia/Operacoes-com-conjuntos',
 'https://codeload.github.com/jonhmaia/Operacoes-com-conjuntos/zip/refs/heads/main',
 E'A = {1, 2, 3}\nB = {2, 3, 4}\n\nA ∪ B = {1, 2, 3, 4}\nA ∩ B = {2, 3}',E'A = {1, 2, 3}\nB = {2, 3, 4}\n\nA ∪ B = {1, 2, 3, 4}\nA ∩ B = {2, 3}',30,true),
('experiment','Visualizador LCS','LCS visualizer',
 'Acompanhe como o algoritmo LCS encontra a maior sequência de caracteres que dois textos têm em comum, na mesma ordem.',
 'Follow how the LCS algorithm finds the longest sequence of characters shared by two strings in the same order.',
 array['HTML','JavaScript'],'https://github.com/jonhmaia/APA-LCS',
 'https://codeload.github.com/jonhmaia/APA-LCS/zip/refs/heads/main',
 E'BANANA + CANA → ANA', E'BANANA + CANA → ANA',40,true);
notify pgrst, 'reload schema';
commit;
