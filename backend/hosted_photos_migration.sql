-- Run once as the Supabase project administrator. Image bytes live in Storage;
-- the existing owner-scoped journal table holds only image metadata.
ALTER TABLE fitnessos.journal DROP CONSTRAINT journal_kind_check;
ALTER TABLE fitnessos.journal ADD CONSTRAINT journal_kind_check
  CHECK (kind IN ('water','sleep','steps','checkin','food','workout','photo'));

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('fitnessos-photos', 'fitnessos-photos', false, 2000000, ARRAY['image/jpeg'])
ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = 2000000,
  allowed_mime_types = ARRAY['image/jpeg'];

CREATE POLICY fitnessos_photo_insert ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'fitnessos-photos'
  AND (storage.foldername(name))[1] = (select auth.uid()::text));
CREATE POLICY fitnessos_photo_read ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'fitnessos-photos'
  AND (storage.foldername(name))[1] = (select auth.uid()::text));
CREATE POLICY fitnessos_photo_delete ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'fitnessos-photos'
  AND (storage.foldername(name))[1] = (select auth.uid()::text));
