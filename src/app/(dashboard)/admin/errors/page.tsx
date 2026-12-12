'use client';

import { StatCard } from '@/components/ui/stat-card'
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  AlertCircle, 
  Trash2, 
  RefreshCcw, 
  Search, 
  Clock, 
  Terminal, 
  Database, 
  PieChart,
  ChevronDown,
  ChevronUp,
  XCircle,
  ShieldAlert,
  ChevronRight,
  Code
} from 'lucide-react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { format } from 'date-fns';
import { RoleGuard } from '@/components/RoleGuard';
import { PageHeader } from '@/components/page-header/PageHeader';

interface AppErrorLog {
  time: string;
  env: string;
  level: string;
  message: string;
  details: any;
}

export default function ErrorMonitoringPage() {
  const [logs, setLogs] = useState<AppErrorLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedLog, setExpandedLog] = useState<number | null>(null);

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/errors');
      setLogs(response.data.logs || []);
    } catch (error) {
      toast.error('Failed to fetch error logs');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const clearLogs = async () => {
    if (!confirm('Are you sure you want to clear all log data? This cannot be undone.')) return;
    
    try {
      await api.delete('/errors/clear');
      setLogs([]);
      toast.success('Logs cleared successfully!');
    } catch (error) {
      toast.error('Failed to clear logs');
    }
  };

  const filteredLogs = logs.filter(log => 
    log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.time.includes(searchTerm)
  );

  const getStatusColor = (message: string) => {
    if (message.includes('Crash')) return 'bg-destructive-bg text-destructive border-destructive-border';
    if (message.includes('422') || message.includes('Validation')) return 'bg-warning-bg text-warning border-warning-border';
    if (message.includes('401')) return 'bg-purple-bg text-purple border-purple-bg';
    return 'bg-info-bg text-info border-info-border';
  };

  return (
    <RoleGuard allowedFeatures={['error_logs']}>
      <div className="p-4 sm:p-6 space-y-4 sm:space-y-6 max-w-[1400px] mx-auto w-full pb-10">
        {/* Header section with glass effect */}
        <PageHeader
          title="Error Monitoring"
          description="Live tracking and analysis of application-wide errors and crashes."
          icon={<ShieldAlert className="h-6 w-6 text-destructive" />}
          actions={
            <div className="flex items-center gap-3 w-full md:w-auto">
              <Button 
                variant="outline" 
                onClick={fetchLogs} 
                className="flex-1 md:flex-none border-border h-11"
                disabled={isLoading}
              >
                <RefreshCcw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button 
                variant="danger" 
                onClick={clearLogs} 
                className="flex-1 md:flex-none h-11 shadow-lg "
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Clear Logs
              </Button>
            </div>
          }
        />

        {/* Stats Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard label="Total Errors" tone="danger" icon={AlertCircle} value={logs.length} hint="In the current log session" />
          <StatCard label="API Failures" tone="warning" icon={Database} value={logs.filter(l => l.message.includes('API')).length} hint="Failed API calls" />
          <StatCard label="Client Crashes" tone="purple" icon={Terminal} value={logs.filter(l => l.message.includes('Crash')).length} hint="Front-end exceptions" />
          <StatCard label="Environment" tone="info" icon={Clock} value={<span className="uppercase">local</span>} hint="Where errors are captured" />
        </div>

        {/* Main Log Table */}
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-border flex flex-row items-center justify-between px-6 py-4">
            <div>
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
                <Terminal className="h-4 w-4 text-brand" />
                Recent Logs
              </CardTitle>
            </div>
            <div className="relative w-64 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
              <Input 
                placeholder="Filter logs..." 
                className="pl-10 h-9 rounded-lg"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <RefreshCcw className="h-12 w-12 text-primary animate-spin opacity-20" />
                <p className="text-text-secondary font-medium animate-pulse">Streaming error logs...</p>
              </div>
            ) : filteredLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success-bg">
                  <CheckCircle2 className="h-7 w-7 text-success" />
                </div>
                <div className="text-center">
                  <p className="text-base font-semibold text-foreground">Clean slate</p>
                  <p className="text-sm text-text-secondary">No errors detected in the current log session.</p>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto no-scrollbar">
                <Table>
                  <TableHeader className="bg-muted">
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="w-10"></TableHead>
                      <TableHead className="w-[200px] font-bold text-text-secondary uppercase text-[11px] tracking-wider">Timestamp</TableHead>
                      <TableHead className="w-[150px] font-bold text-text-secondary uppercase text-[11px] tracking-wider text-center">Severity</TableHead>
                      <TableHead className="font-bold text-text-secondary uppercase text-[11px] tracking-wider">Exception / Message</TableHead>
                      <TableHead className="w-10 text-right"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLogs.map((log, index) => (
                      <React.Fragment key={index}>
                        <TableRow 
                          className={`
                            group cursor-pointer transition-colors
                            ${expandedLog === index ? 'bg-brand-soft' : 'hover:bg-secondary'}
                            border-border
 `}
                          onClick={() => setExpandedLog(expandedLog === index ? null : index)}
                        >
                          <TableCell className="text-center">
                             {expandedLog === index ? <ChevronDown className="h-4 w-4 text-brand" /> : <ChevronRight className="h-4 w-4 text-text-secondary group-hover:text-text-secondary" />}
                          </TableCell>
                          <TableCell className="font-mono text-xs text-text-secondary">
                            {log.time}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge className={`px-2.5 py-0.5 border-2 shadow-sm font-bold tracking-tight ${getStatusColor(log.message)}`}>
                              {(log.level || 'info').toUpperCase()}
                            </Badge>
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="font-bold text-foreground line-clamp-1 group-hover:text-brand:text-brand transition-colors">
                              {log.message}
                            </div>
                            {log.details?.ip && (
                              <div className="text-[10px] text-text-secondary font-mono mt-1 flex items-center gap-1.5">
                                <RefreshCcw className="h-3 w-3" />
                                IP: {log.details.ip}
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                             {/* Action buttons could go here */}
                          </TableCell>
                        </TableRow>
                        
                        {/* Expandable Technical Details */}
                        {expandedLog === index && (
                          <TableRow className="bg-muted border-none">
                            <TableCell colSpan={5} className="p-0">
                              <div className="p-6 space-y-5 animate-in slide-in-from-top-2 duration-200">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="space-y-3">
                                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary w-fit">
                                      <Terminal className="h-4 w-4 text-text-secondary" />
                                      <span className="text-[11px] font-bold text-foreground uppercase tracking-widest">Metadata</span>
                                    </div>
                                    <pre className="p-5 rounded-2xl bg-card border border-border text-[12px] leading-relaxed overflow-x-auto shadow-inner text-foreground font-mono">
                                      {JSON.stringify(log.details?.data || { no_data: true }, null, 2)}
                                    </pre>
                                  </div>
                                  <div className="space-y-3">
                                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary w-fit">
                                      <Code className="h-4 w-4 text-text-secondary" />
                                      <span className="text-[11px] font-bold text-foreground uppercase tracking-widest">System Context</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                       <div className="p-4 rounded-2xl border border-border bg-card">
                                          <p className="text-[10px] text-text-secondary uppercase font-bold tracking-wider mb-1">Environment</p>
                                          <p className="font-mono text-sm font-bold text-brand">{log.env}</p>
                                       </div>
                                       <div className="p-4 rounded-2xl border border-border bg-card">
                                          <p className="text-[10px] text-text-secondary uppercase font-bold tracking-wider mb-1">User IP</p>
                                          <p className="font-mono text-sm font-bold text-brand">{log.details?.ip || 'N/A'}</p>
                                       </div>
                                       {log.details?.data?.status && (
                                         <div className="p-4 rounded-2xl border border-border bg-card">
                                            <p className="text-[10px] text-text-secondary uppercase font-bold tracking-wider mb-1">HTTP Status</p>
                                            <p className="font-mono text-sm font-bold text-destructive">{log.details.data.status}</p>
                                         </div>
                                       )}
                                       {log.details?.data?.time && (
                                         <div className="p-4 rounded-2xl border border-border bg-card">
                                            <p className="text-[10px] text-text-secondary uppercase font-bold tracking-wider mb-1">Client Time</p>
                                            <p className="font-mono text-[11px] font-bold text-brand line-clamp-1">{log.details.data.time}</p>
                                         </div>
                                       )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
          <div className="px-6 py-3 border-t border-border text-xs text-text-secondary flex items-center justify-between">
             <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-success animate-pulse"></div>
                Live monitoring active
             </div>
             <div>
                Showing {filteredLogs.length} of {logs.length} events
             </div>
          </div>
        </Card>
      </div>
    </RoleGuard>
  );
}

function CheckCircle2(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
      <circle cx="12" cy="12" r="10" />
    </svg>
  );
}
