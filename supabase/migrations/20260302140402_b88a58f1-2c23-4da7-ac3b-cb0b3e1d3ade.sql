
-- Create security_scan_reports table to store scan results
CREATE TABLE public.security_scan_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  scan_type TEXT NOT NULL DEFAULT 'manual',
  triggered_by UUID REFERENCES auth.users(id),
  status TEXT NOT NULL DEFAULT 'pending',
  findings JSONB NOT NULL DEFAULT '[]'::jsonb,
  error_count INTEGER NOT NULL DEFAULT 0,
  warn_count INTEGER NOT NULL DEFAULT 0,
  info_count INTEGER NOT NULL DEFAULT 0,
  resolved_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Create security_fix_tickets table for tracking fixes
CREATE TABLE public.security_fix_tickets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  scan_report_id UUID REFERENCES public.security_scan_reports(id) ON DELETE CASCADE,
  finding_id TEXT NOT NULL,
  finding_name TEXT NOT NULL,
  finding_level TEXT NOT NULL DEFAULT 'error',
  finding_description TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  assigned_to UUID,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  resolved_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS
ALTER TABLE public.security_scan_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_fix_tickets ENABLE ROW LEVEL SECURITY;

-- Only admins can access scan reports
CREATE POLICY "Admins can manage scan reports"
ON public.security_scan_reports FOR ALL
USING (is_current_user_admin());

-- Only admins can access fix tickets
CREATE POLICY "Admins can manage fix tickets"
ON public.security_fix_tickets FOR ALL
USING (is_current_user_admin());

-- Trigger for updated_at on fix tickets
CREATE TRIGGER update_security_fix_tickets_updated_at
BEFORE UPDATE ON public.security_fix_tickets
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
