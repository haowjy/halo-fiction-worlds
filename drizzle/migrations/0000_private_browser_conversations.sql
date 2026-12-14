CREATE TABLE public.browser_conversations (
 browser_hash text NOT NULL,
 slug text NOT NULL,
 snapshot jsonb NOT NULL,
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (browser_hash, slug)
);
GRANT ALL ON public.browser_conversations TO service_role;
ALTER TABLE public.browser_conversations ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.browser_conversations IS 'Private browser-owned conversation and file snapshots; accessed only by server handlers that verify an HttpOnly browser capability cookie. No provider keys.';