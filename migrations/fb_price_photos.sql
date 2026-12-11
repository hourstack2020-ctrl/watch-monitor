CREATE TABLE public.fb_price_photos (
    photo_id text PRIMARY KEY CHECK (photo_id ~ '^[0-9]{1,24}$'),
    jpeg bytea NOT NULL CHECK (octet_length(jpeg) BETWEEN 4 AND 1000000)
);

ALTER TABLE public.fb_price_photos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.fb_price_photos FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.fb_price_photos TO watch_monitor_app;
CREATE POLICY backend_fb_price_photo_read ON public.fb_price_photos
    FOR SELECT TO watch_monitor_app USING (true);
