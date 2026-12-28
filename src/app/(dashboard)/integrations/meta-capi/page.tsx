'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { 
  Activity, 
  BarChart3, 
  Settings, 
  Plus, 
  Zap, 
  Database, 
  Terminal, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  LineChart as LineChartIcon,
  ShieldCheck,
  Send,
  Loader2,
  ChevronLeft
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { integrationApi } from '@/lib/api';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { PixelTestConsole } from '@/components/meta-capi/PixelTestConsole';
import { ManualPixelDialog } from '@/components/meta-capi/ManualPixelDialog';
import { useRouter } from 'next/navigation';
import { metaExtrasEnabled } from '@/lib/metaReview';
import { PageHeader } from '@/components/page-header/PageHeader';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { CrmEventsSetup } from '@/components/meta-capi/CrmEventsSetup';

interface CAPIMetrics {
  total_events: number;
  total_conversions: number;
  total_revenue: number;
  currency: string;
}

interface EventBreakdown {
  event_name: string;
  count: number;
}

interface ChartData {
  date: string;
  count: number;
}

function MetaCapiHub() {
  const router = useRouter();
  const [pixels, setPixels] = useState<any[]>([]);
  // Every saved connection, copies included, so a copy can be deleted. `pixels` has one per dataset.
  const [connections, setConnections] = useState<any[]>([]);
  const [toDelete, setToDelete] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [metrics, setMetrics] = useState<CAPIMetrics | null>(null);
  const [breakdown, setBreakdown] = useState<EventBreakdown[]>([]);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [adAccounts, setAdAccounts] = useState<any[]>([]);
  const [showManualPixelDialog, setShowManualPixelDialog] = useState(false);
  // The setup panel above reads the same connection, so it reloads when the list below changes it.
  const [setupKey, setSetupKey] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [configRes, metricsRes] = await Promise.all([
        integrationApi.getConversionApiConfiguration(true),
        integrationApi.getMetaPixelRoiSummary(30)
      ]);

      // Map manual configurations to the Pixel interface expected by sub-components
      const manualPixels = (configRes.configurations || []).map((c: any) => ({
        id: c.integration_id,
        pixel_id: c.pixel_id,
        name: c.page_name,
        ad_account_id: '',
        is_active: c.is_active !== false && c.is_configured
      }));

      // The same dataset saved more than once shows as one row (an active copy wins), so a pick is never ambiguous.
      const seen = new Map<string, any>();
      manualPixels.forEach((p: any) => {
        const kept = seen.get(p.pixel_id);
        if (!kept || (!kept.is_active && p.is_active)) seen.set(p.pixel_id, p);
      });
      setPixels(Array.from(seen.values()));
      setConnections(manualPixels);
      setMetrics(metricsRes.summary || null);
      setBreakdown(metricsRes.breakdown || []);
      setChartData(metricsRes.chart_data || []);
      setAdAccounts([]); // Manual mode doesn't use OAuth ad accounts
    } catch (err: any) {
      toast.error('Failed to load CAPI dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSyncPixels = async () => {
    try {
      setIsSyncing(true);
      await integrationApi.syncMetaPixels();
      toast.success('Pixels synced successfully');
      fetchData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to sync pixels');
    } finally {
      setIsSyncing(false);
    }
  };

  const COLORS = ['var(--crm-accent)', 'var(--crm-green)', 'var(--crm-amber)', 'var(--crm-red)', 'var(--crm-purple)', '#EC4899'];

  return (
    <div className="flex flex-col flex-1 gap-4 sm:gap-5">
      <PageHeader
        title="Meta Conversions API"
        description="Tell Meta which leads turn into meetings and sales, so your ads find more of them."
        icon={<Zap className="h-6 w-6 text-primary" />}
        actions={
          <Button 
            variant="outline" 
            onClick={fetchData}
            className="bg-card border-border text-text-tertiary hover:text-foreground rounded-lg font-semibold h-9 px-4 shadow-sm"
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        }
      />

      <Tabs defaultValue="setup" className="w-full">
        <TabsList className="bg-muted p-1 rounded-xl">
          <TabsTrigger value="setup" className="flex items-center gap-2 px-6 rounded-lg text-sm font-semibold data-[state=active]:bg-card dark:data-[state=active]:bg-shell-bg data-[state=active]:shadow-sm data-[state=active]:text-foreground dark:data-[state=active]:text-white transition-all">Setup</TabsTrigger>
          <TabsTrigger value="activity" className="flex items-center gap-2 px-6 rounded-lg text-sm font-semibold data-[state=active]:bg-card dark:data-[state=active]:bg-shell-bg data-[state=active]:shadow-sm data-[state=active]:text-foreground dark:data-[state=active]:text-white transition-all">Activity</TabsTrigger>
          <TabsTrigger value="advanced" className="flex items-center gap-2 px-6 rounded-lg text-sm font-semibold data-[state=active]:bg-card dark:data-[state=active]:bg-shell-bg data-[state=active]:shadow-sm data-[state=active]:text-foreground dark:data-[state=active]:text-white transition-all">Advanced</TabsTrigger>
        </TabsList>

        <TabsContent value="setup" className="mt-6">
          <CrmEventsSetup key={setupKey} />
        </TabsContent>

        <TabsContent value="activity" className="mt-6 flex flex-col gap-4 sm:gap-5">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Stat 1: Total Events */}
        <div className="bg-card border border-border shadow-sm rounded-2xl p-5 flex flex-col gap-3 hover:shadow-md transition-all">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-brand-soft border border-brand-soft flex items-center justify-center shrink-0">
              <Activity className="h-5 w-5 text-brand " />
            </div>
            <h3 className="text-[12px] font-bold text-text-secondary uppercase tracking-wider">Total Events (30d)</h3>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-foreground tracking-tight">{metrics?.total_events || 0}</div>
            <p className="text-xs font-semibold text-success flex items-center mt-1.5 uppercase tracking-wide">
              <TrendingUp className="h-3.5 w-3.5 mr-1" />
              Live server-side signals
            </p>
          </div>
        </div>

        {/* Stat 2: Total Conversions */}
        <div className="bg-card border border-border shadow-sm rounded-2xl p-5 flex flex-col gap-3 hover:shadow-md transition-all">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-success-bg border border-success-border flex items-center justify-center shrink-0">
              <ShieldCheck className="h-5 w-5 text-success " />
            </div>
            <h3 className="text-[12px] font-bold text-text-secondary uppercase tracking-wider">Total Conversions</h3>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-foreground tracking-tight">{metrics?.total_conversions || 0}</div>
            <p className="text-xs font-semibold text-text-secondary flex items-center mt-1.5 uppercase tracking-wide">
              Matched attribution data
            </p>
          </div>
        </div>

        {/* Stat 3: Tracked Revenue */}
        <div className="bg-card border border-border shadow-sm rounded-2xl p-5 flex flex-col gap-3 hover:shadow-md transition-all">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-warning-bg border border-warning-border flex items-center justify-center shrink-0">
              <BarChart3 className="h-5 w-5 text-warning " />
            </div>
            <h3 className="text-[12px] font-bold text-text-secondary uppercase tracking-wider">Tracked Revenue</h3>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-foreground tracking-tight">
              {metrics?.currency || 'INR'} {metrics?.total_revenue?.toLocaleString() || 0}
            </div>
            <p className="text-xs font-semibold text-text-secondary flex items-center mt-1.5 uppercase tracking-wide">
              From Purchase events
            </p>
          </div>
        </div>

        {/* Stat 4: Active Pixels */}
        <div className="bg-card border border-border shadow-sm rounded-2xl p-5 flex flex-col gap-3 hover:shadow-md transition-all">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-purple-bg border border-purple flex items-center justify-center shrink-0">
              <Database className="h-5 w-5 text-purple " />
            </div>
            <h3 className="text-[12px] font-bold text-text-secondary uppercase tracking-wider">Active Pixels</h3>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-foreground tracking-tight">{pixels.filter(p => p.is_active).length}</div>
            <p className="text-xs font-semibold text-text-secondary flex items-center mt-1.5 uppercase tracking-wide">
              Of {pixels.length} total synced
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4 bg-card border border-border shadow-sm min-w-0 rounded-2xl flex flex-col">
          <div className="p-5 pb-0">
            <h3 className="text-[15px] font-bold text-foreground flex items-center gap-2">
              <LineChartIcon className="h-5 w-5 text-brand" />
              Event Volume Trends
            </h3>
            <p className="text-[13px] text-text-secondary mt-1">
              Daily conversion events sent via server-side API.
            </p>
          </div>
          <div className="p-5 h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="opacity-10" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="currentColor" 
                  className="opacity-50"
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(val) => new Date(val).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                />
                <YAxis 
                  stroke="currentColor" 
                  className="opacity-50"
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(val) => `${val}`}
                />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                  labelStyle={{ color: 'hsl(var(--muted-foreground))', marginBottom: '4px' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="count" 
                  stroke="var(--crm-accent)" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: 'var(--crm-accent)', strokeWidth: 2, stroke: 'hsl(var(--background))' }}
                  activeDot={{ r: 6, fill: 'var(--crm-accent)', strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-3 bg-card border border-border shadow-sm min-w-0 rounded-2xl flex flex-col">
          <div className="p-5 pb-0">
            <h3 className="text-[15px] font-bold text-foreground flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-purple" />
              Events Breakdown
            </h3>
            <p className="text-[13px] text-text-secondary mt-1">
              Distribution of event types across all pixels.
            </p>
          </div>
          <div className="p-5 h-[300px] w-full">
            {breakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={breakdown} layout="vertical" margin={{ left: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="opacity-10" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="event_name" 
                    type="category" 
                    stroke="currentColor" 
                    className="opacity-50"
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false}
                    width={80}
                  />
                  <RechartsTooltip 
                    cursor={{ fill: 'hsl(var(--accent))' }}
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={20}>
                    {breakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-text-secondary opacity-50">
                <BarChart3 className="h-12 w-12 mb-2" />
                <p>No event data found</p>
              </div>
            )}
          </div>
        </div>
      </div>

        </TabsContent>

        <TabsContent value="advanced" className="mt-6">
      <Tabs defaultValue="pixels" className="w-full">
        <TabsList className="bg-muted p-1 rounded-xl">
          <TabsTrigger value="tester" className="flex items-center gap-2 px-6 rounded-lg text-sm font-semibold data-[state=active]:bg-card dark:data-[state=active]:bg-shell-bg data-[state=active]:shadow-sm data-[state=active]:text-foreground dark:data-[state=active]:text-white transition-all">
            <Terminal className="h-4 w-4" />
            Testing Console
          </TabsTrigger>
          <TabsTrigger value="pixels" className="flex items-center gap-2 px-6 rounded-lg text-sm font-semibold data-[state=active]:bg-card dark:data-[state=active]:bg-shell-bg data-[state=active]:shadow-sm data-[state=active]:text-foreground dark:data-[state=active]:text-white transition-all">
            <Settings className="h-4 w-4" />
            Manage Pixels
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tester" className="mt-6">
          <div className="bg-card border border-border shadow-sm rounded-2xl overflow-hidden">
            <PixelTestConsole 
              pixels={pixels.filter(p => p.is_active)} 
              adAccounts={adAccounts} 
              onRefreshPixels={fetchData} 
              isSyncingPixels={isSyncing} 
            />
          </div>
        </TabsContent>

        <TabsContent value="pixels" className="mt-6">
          <div className="bg-card border border-border shadow-sm rounded-2xl flex flex-col">
            <div className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border ">
              <div>
                <h3 className="text-[15px] font-bold text-foreground ">Active Meta Pixels</h3>
                <p className="text-[13px] text-text-secondary mt-1">
                  Toggle pixels to enable or disable server-side tracking for specific lead sources.
                </p>
              </div>
              <Button onClick={() => setShowManualPixelDialog(true)} className="bg-primary hover:bg-brand-hover text-white shrink-0 rounded-lg font-semibold shadow-sm h-9 px-4">
                <Plus className="h-4 w-4 mr-2" />
                Add Pixel
              </Button>
            </div>
            <div className="p-5">
              <div className="rounded-xl border border-border overflow-x-auto bg-muted ">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted text-text-secondary font-bold uppercase tracking-wider text-xs border-b border-border ">
                    <tr>
                      <th className="px-4 py-3">Pixel Name</th>
                      <th className="px-4 py-3">Pixel ID</th>
                      <th className="px-4 py-3">Ad Account</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-card ">
                    {connections.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-text-secondary ">
                          No pixels found. Click "Add Pixel" to configure one manually.
                        </td>
                      </tr>
                    ) : (
                      connections.map((pixel) => (
                        <tr key={pixel.id} className="hover:bg-accent/50 transition-colors">
                          <td className="px-4 py-4 font-semibold">
                            {pixel.name}
                            {connections.filter(c => c.pixel_id === pixel.pixel_id).length > 1 && (
                              <span className="ml-2 rounded bg-warning-bg px-1.5 py-0.5 text-[10px] font-bold uppercase text-warning">Copy</span>
                            )}
                          </td>
                          <td className="px-4 py-4 font-mono text-text-secondary">{pixel.pixel_id}</td>
                          <td className="px-4 py-4 text-text-secondary">{pixel.ad_account_id}</td>
                          <td className="px-4 py-4">
                            <span className={cn("text-xs font-bold tracking-wider px-2 py-1 rounded-md", pixel.is_active ? "bg-success-bg text-success border border-success-border " : "bg-muted text-text-secondary border border-border ")}>
                              {pixel.is_active ? 'ACTIVE' : 'INACTIVE'}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-right">
                            <Button 
                              variant="outline" 
                              size="sm"
                              className={cn(
 "h-8 px-3 rounded-lg text-xs font-semibold shadow-sm",
                                pixel.is_active 
                                  ? "text-text-secondary hover:text-destructive hover:bg-destructive-bg border-border hover:border-destructive-border"
                                  : "text-success hover:text-success hover:bg-success-bg border-success-border"
                              )}
                              onClick={async () => {
                                try {
                                  await integrationApi.setConversionApiStatus(pixel.id, !pixel.is_active);
                                  toast.success(`Pixel ${pixel.is_active ? 'disabled' : 'enabled'}`);
                                  fetchData();
                                  setSetupKey(k => k + 1);
                                } catch (err: any) {
                                  toast.error(err.message);
                                }
                              }}
                            >
                              {pixel.is_active ? 'Disable' : 'Enable'}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="ml-2 h-8 rounded-lg px-3 text-xs font-semibold text-destructive hover:bg-destructive-bg hover:text-destructive border-border hover:border-destructive-border"
                              onClick={() => setToDelete(pixel)}
                            >
                              Delete
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
        </TabsContent>
      </Tabs>

      <AlertDialog open={!!toDelete} onOpenChange={(open) => !open && !deleting && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this connection?</AlertDialogTitle>
            <AlertDialogDescription>
              {toDelete?.name} ({toDelete?.pixel_id}) will stop sending events to Meta. Your leads and the events already sent are not affected.
              {connections.filter(c => c.pixel_id === toDelete?.pixel_id).length > 1
                ? ' Another saved copy of this dataset stays, so events keep flowing.'
                : ' You can connect it again at any time.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:opacity-90"
              onClick={async (e) => {
                e.preventDefault();
                setDeleting(true);
                try {
                  await integrationApi.deleteConversionApiConnection(toDelete.id);
                  toast.success('Connection deleted');
                  setToDelete(null);
                  fetchData();
                  setSetupKey(k => k + 1);
                } catch (err: any) {
                  toast.error(err.message);
                } finally {
                  setDeleting(false);
                }
              }}
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ManualPixelDialog 
        open={showManualPixelDialog} 
        onClose={() => setShowManualPixelDialog(false)} 
        onSuccess={() => { fetchData(); setSetupKey(k => k + 1); }} 
      />
    </div>
  );
}

/** Not part of the current Meta App Review: the page is closed until the feature is switched on. */
export default function MetaCapiHubPage() {
  const router = useRouter();
  useEffect(() => {
    if (!metaExtrasEnabled) router.replace('/integrations');
  }, [router]);
  if (!metaExtrasEnabled) return null;
  return <MetaCapiHub />;
}
