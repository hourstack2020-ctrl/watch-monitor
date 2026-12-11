-- Applied via Supabase migration create_private_fb_price_imports.
-- Imported payloads belong in the database, never in the public repository.
CREATE TABLE public.fb_price_imports (
    source_sha256 text PRIMARY KEY CHECK (source_sha256 ~ '^[a-f0-9]{64}$'),
    imported_at timestamptz NOT NULL DEFAULT now(),
    payload jsonb NOT NULL CHECK (jsonb_typeof(payload->'listings')='array')
);
ALTER TABLE public.fb_price_imports ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.fb_price_imports FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.fb_price_imports TO watch_monitor_app;
CREATE POLICY backend_fb_price_read ON public.fb_price_imports
    FOR SELECT TO watch_monitor_app USING (true);
