CREATE INDEX messages_sender_id_idx ON public.messages (sender_id);

CREATE POLICY "Students and admins can read message attachments"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'student-messages'
  AND (
    (storage.foldername(name))[1] = (select auth.uid())::text
    OR (select public.has_role((select auth.uid()), 'admin'))
  )
);

CREATE POLICY "Students and admins can upload message attachments"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'student-messages'
  AND (
    (storage.foldername(name))[1] = (select auth.uid())::text
    OR (select public.has_role((select auth.uid()), 'admin'))
  )
);

CREATE POLICY "Students and admins can update their message attachments"
ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'student-messages'
  AND (
    (storage.foldername(name))[1] = (select auth.uid())::text
    OR (select public.has_role((select auth.uid()), 'admin'))
  )
)
WITH CHECK (
  bucket_id = 'student-messages'
  AND (
    (storage.foldername(name))[1] = (select auth.uid())::text
    OR (select public.has_role((select auth.uid()), 'admin'))
  )
);

CREATE POLICY "Students and admins can delete message attachments"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'student-messages'
  AND (
    (storage.foldername(name))[1] = (select auth.uid())::text
    OR (select public.has_role((select auth.uid()), 'admin'))
  )
);
