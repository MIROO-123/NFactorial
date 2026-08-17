insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'user-music',
  'user-music',
  false,
  20971520,
  array['audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/x-wav', 'audio/webm', 'audio/ogg', 'audio/aac', 'audio/x-m4a', 'audio/flac']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "upload own music"
on storage.objects for insert to authenticated
with check (bucket_id = 'user-music' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "read own music"
on storage.objects for select to authenticated
using (bucket_id = 'user-music' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "delete own music"
on storage.objects for delete to authenticated
using (bucket_id = 'user-music' and (storage.foldername(name))[1] = auth.uid()::text);
