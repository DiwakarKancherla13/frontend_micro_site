CREATE TABLE public.threads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  thread_id TEXT NOT NULL UNIQUE,
  customer_email TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'waiting_customer', 'retained', 'cancelled')),
  offer_sent BOOLEAN DEFAULT false,
  offer_accepted BOOLEAN DEFAULT false,
  cancelled BOOLEAN DEFAULT false,
  last_updated TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  start_year TEXT,
  current_plan TEXT,
  plan_price NUMERIC,
  subject TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.email_activity (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  thread_id TEXT NOT NULL,
  sender TEXT,
  recipient TEXT,
  subject TEXT,
  message TEXT,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  direction TEXT NOT NULL CHECK (direction IN ('incoming', 'outgoing')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.system_metrics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  total_tickets INTEGER NOT NULL DEFAULT 0,
  total_discounts INTEGER NOT NULL DEFAULT 0,
  total_retained INTEGER NOT NULL DEFAULT 0,
  total_cancelled INTEGER NOT NULL DEFAULT 0,
  last_updated TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access to threads" ON public.threads FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to email_activity" ON public.email_activity FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to system_metrics" ON public.system_metrics FOR ALL USING (true) WITH CHECK (true);

CREATE INDEX idx_threads_status ON public.threads (status);
CREATE INDEX idx_threads_customer_email ON public.threads (customer_email);
CREATE INDEX idx_email_activity_thread_id ON public.email_activity (thread_id);
CREATE INDEX idx_email_activity_timestamp ON public.email_activity (timestamp DESC);

INSERT INTO public.system_metrics (total_tickets, total_discounts, total_retained, total_cancelled) VALUES (0, 0, 0, 0);