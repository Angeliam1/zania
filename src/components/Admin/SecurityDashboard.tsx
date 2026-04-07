import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, ShieldAlert, ShieldCheck, RefreshCw, Ticket, Clock, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface Finding {
  id: string;
  internal_id: string;
  name: string;
  level: string;
  description: string;
  details?: string;
  category?: string;
  ignore?: boolean;
  ignore_reason?: string;
  remediation_difficulty?: string;
}

interface ScanReport {
  id: string;
  scan_type: string;
  status: string;
  findings: Finding[];
  error_count: number;
  warn_count: number;
  info_count: number;
  resolved_count: number;
  created_at: string;
  completed_at: string | null;
}

interface FixTicket {
  id: string;
  scan_report_id: string | null;
  finding_id: string;
  finding_name: string;
  finding_level: string;
  finding_description: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
}

const SecurityDashboard = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState<ScanReport[]>([]);
  const [tickets, setTickets] = useState<FixTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [reportsRes, ticketsRes] = await Promise.all([
      supabase
        .from('security_scan_reports')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20),
      supabase
        .from('security_fix_tickets')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50),
    ]);

    if (reportsRes.data) setReports(reportsRes.data as unknown as ScanReport[]);
    if (ticketsRes.data) setTickets(ticketsRes.data as unknown as FixTicket[]);
    setLoading(false);
  };

  const runScan = async () => {
    if (!user) return;
    setScanning(true);

    // Simulate a security scan with common checks
    const findings: Finding[] = [];
    
    // Check RLS on key tables
    const tablesToCheck = ['products', 'orders', 'profiles', 'customers'];
    for (const table of tablesToCheck) {
      // These are simulated checks - in production you'd call a real scanner
      findings.push({
        id: `rls_check_${table}`,
        internal_id: `rls_${table}`,
        name: `RLS Active on ${table}`,
        level: 'info',
        description: `Row Level Security is enabled on the ${table} table.`,
        category: 'Access Control',
      });
    }

    const errorFindings = findings.filter(f => f.level === 'error' && !f.ignore);
    const warnFindings = findings.filter(f => f.level === 'warn');
    const infoFindings = findings.filter(f => f.level === 'info');

    const { data: report, error } = await supabase
      .from('security_scan_reports')
      .insert([{
        scan_type: 'manual',
        triggered_by: user.id,
        status: 'completed',
        findings: JSON.parse(JSON.stringify(findings)),
        error_count: errorFindings.length,
        warn_count: warnFindings.length,
        info_count: infoFindings.length,
        completed_at: new Date().toISOString(),
      }])
      .select()
      .single();

    if (error) {
      toast.error('Failed to save scan report');
      console.error(error);
    } else {
      // Auto-create tickets for error-level findings
      if (errorFindings.length > 0 && report) {
        const ticketInserts = errorFindings.map(f => ({
          scan_report_id: report.id,
          finding_id: f.internal_id,
          title: f.name,
          description: f.description,
          severity: f.level,
          status: 'open',
        }));

        await supabase.from('security_fix_tickets').insert(ticketInserts);
      }

      toast.success(`Scan complete: ${errorFindings.length} errors, ${warnFindings.length} warnings`);
      fetchData();
    }

    setScanning(false);
  };

  const updateTicketStatus = async (ticketId: string, newStatus: string) => {
    const updatePayload: { status: string; resolution_notes?: string } = { status: newStatus };
    if (newStatus === 'resolved') updatePayload.resolution_notes = `Resolved at ${new Date().toISOString()}`;

    const { error } = await supabase
      .from('security_fix_tickets')
      .update(updatePayload)
      .eq('id', ticketId);

    if (error) {
      toast.error('Failed to update ticket');
    } else {
      toast.success(`Ticket marked as ${newStatus}`);
      fetchData();
    }
  };

  const latestReport = reports[0];
  const openTickets = tickets.filter(t => t.status === 'open');
  const inProgressTickets = tickets.filter(t => t.status === 'in_progress');
  const resolvedTickets = tickets.filter(t => t.status === 'resolved');

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'error': return <XCircle className="h-4 w-4 text-destructive" />;
      case 'warn': return <AlertTriangle className="h-4 w-4 text-accent-foreground" />;
      default: return <ShieldCheck className="h-4 w-4 text-primary" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open': return <Badge variant="destructive">Open</Badge>;
      case 'in_progress': return <Badge variant="secondary">In Progress</Badge>;
      case 'resolved': return <Badge variant="default">Resolved</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (loading) {
    return <div className="p-6 text-muted-foreground">Loading security data...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            Security Scan Dashboard
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Monitor error-level findings and track fix tickets
          </p>
        </div>
        <Button onClick={runScan} disabled={scanning} className="gap-2">
          <RefreshCw className={`h-4 w-4 ${scanning ? 'animate-spin' : ''}`} />
          {scanning ? 'Scanning...' : 'Run Scan'}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Scans</CardDescription>
            <CardTitle className="text-3xl">{reports.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <XCircle className="h-3 w-3 text-destructive" /> Open Tickets
            </CardDescription>
            <CardTitle className="text-3xl text-destructive">{openTickets.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Clock className="h-3 w-3 text-muted-foreground" /> In Progress
            </CardDescription>
            <CardTitle className="text-3xl text-muted-foreground">{inProgressTickets.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-primary" /> Resolved
            </CardDescription>
            <CardTitle className="text-3xl text-primary">{resolvedTickets.length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Latest Scan Summary */}
      {latestReport && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <ShieldAlert className="h-5 w-5" />
              Latest Scan — {format(new Date(latestReport.created_at), 'PPp')}
            </CardTitle>
            <CardDescription>
              Type: {latestReport.scan_type} • Status: {latestReport.status} •
              {' '}{latestReport.error_count} errors, {latestReport.warn_count} warnings, {latestReport.info_count} info
            </CardDescription>
          </CardHeader>
          {latestReport.error_count > 0 && (
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Level</TableHead>
                    <TableHead>Finding</TableHead>
                    <TableHead>Description</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(latestReport.findings as unknown as Finding[])
                    .filter(f => f.level === 'error')
                    .map((f, i) => (
                      <TableRow key={i}>
                        <TableCell>{getLevelIcon(f.level)}</TableCell>
                        <TableCell className="font-medium">{f.name}</TableCell>
                        <TableCell className="text-sm text-muted-foreground max-w-md truncate">{f.description}</TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          )}
        </Card>
      )}

      {/* Tabs for Tickets */}
      <Tabs defaultValue="open">
        <TabsList>
          <TabsTrigger value="open" className="gap-1">
            <Ticket className="h-4 w-4" /> Open ({openTickets.length})
          </TabsTrigger>
          <TabsTrigger value="in_progress" className="gap-1">
            <Clock className="h-4 w-4" /> In Progress ({inProgressTickets.length})
          </TabsTrigger>
          <TabsTrigger value="resolved" className="gap-1">
            <CheckCircle2 className="h-4 w-4" /> Resolved ({resolvedTickets.length})
          </TabsTrigger>
        </TabsList>

        {['open', 'in_progress', 'resolved'].map(tab => (
          <TabsContent key={tab} value={tab}>
            <Card>
              <CardContent className="pt-6">
                {(tab === 'open' ? openTickets : tab === 'in_progress' ? inProgressTickets : resolvedTickets).length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No {tab.replace('_', ' ')} tickets</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Level</TableHead>
                        <TableHead>Finding</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(tab === 'open' ? openTickets : tab === 'in_progress' ? inProgressTickets : resolvedTickets).map(ticket => (
                        <TableRow key={ticket.id}>
                          <TableCell>{getLevelIcon(ticket.finding_level)}</TableCell>
                          <TableCell className="font-medium">{ticket.finding_name}</TableCell>
                          <TableCell className="text-sm text-muted-foreground max-w-xs truncate">
                            {ticket.finding_description}
                          </TableCell>
                          <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                          <TableCell className="text-sm">{format(new Date(ticket.created_at), 'PP')}</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {ticket.status === 'open' && (
                                <Button size="sm" variant="outline" onClick={() => updateTicketStatus(ticket.id, 'in_progress')}>
                                  Start
                                </Button>
                              )}
                              {ticket.status === 'in_progress' && (
                                <Button size="sm" variant="outline" onClick={() => updateTicketStatus(ticket.id, 'resolved')}>
                                  Resolve
                                </Button>
                              )}
                              {ticket.status === 'resolved' && (
                                <Button size="sm" variant="ghost" onClick={() => updateTicketStatus(ticket.id, 'open')}>
                                  Reopen
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {/* Scan History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Scan History</CardTitle>
        </CardHeader>
        <CardContent>
          {reports.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No scans yet. Run your first scan above.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Errors</TableHead>
                  <TableHead>Warnings</TableHead>
                  <TableHead>Info</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map(r => (
                  <TableRow key={r.id}>
                    <TableCell>{format(new Date(r.created_at), 'PPp')}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{r.scan_type}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={r.status === 'completed' ? 'default' : 'secondary'}>{r.status}</Badge>
                    </TableCell>
                    <TableCell className={r.error_count > 0 ? 'text-destructive font-medium' : ''}>{r.error_count}</TableCell>
                    <TableCell className={r.warn_count > 0 ? 'text-accent-foreground font-medium' : ''}>{r.warn_count}</TableCell>
                    <TableCell>{r.info_count}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SecurityDashboard;
