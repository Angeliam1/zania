
-- Tighten audit_logs INSERT to authenticated only
DROP POLICY IF EXISTS "Authenticated can insert audit logs" ON public.audit_logs;
CREATE POLICY "Authenticated can insert audit logs" ON public.audit_logs FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Tighten notifications INSERT to service role / admin
DROP POLICY IF EXISTS "System can create notifications" ON public.notifications;
CREATE POLICY "Admins can create notifications" ON public.notifications FOR INSERT TO authenticated WITH CHECK (is_admin(auth.uid()));

-- Tighten wishlist_notifications INSERT
DROP POLICY IF EXISTS "System can create wishlist notifications" ON public.wishlist_notifications;
CREATE POLICY "Admins can create wishlist notifications" ON public.wishlist_notifications FOR INSERT TO authenticated WITH CHECK (is_admin(auth.uid()));

-- Tighten chat_messages INSERT
DROP POLICY IF EXISTS "Authenticated can send messages" ON public.chat_messages;
CREATE POLICY "Authenticated can send messages" ON public.chat_messages FOR INSERT TO authenticated WITH CHECK (auth.uid() = sender_id);
