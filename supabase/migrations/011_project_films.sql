-- Films shown as project covers. cover_image_url stays as the still for
-- social previews and for visitors who prefer less motion.
alter table public.projects
  add column if not exists cover_video_url text,
  add column if not exists cover_loop_url text;

comment on column public.projects.cover_video_url is '16:9 film with sound, shown on the project page';
comment on column public.projects.cover_loop_url is 'Silent 3:4 loop for the gallery. The still has the same name, as .jpg';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('motions', 'motions', true, 52428800, array['video/mp4', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
