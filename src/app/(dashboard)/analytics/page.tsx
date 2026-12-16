'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  PieChart, Pie, Cell, RadialBarChart, RadialBar,
  ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid,
  Legend, TooltipProps
} from 'recharts'
import {
  TrendingUp, TrendingDown, Users, Target, DollarSign,
  Calendar, Activity, Zap, ArrowUpRight, ArrowDownRight,
  BarChart2, PieChart as PieIcon, Filter, Database, EyeOff
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { RoleGuard } from '@/components/RoleGuard'
import { PageHeader } from '@/components/page-header/PageHeader'
import { getAnalyticsData } from '@/lib/api'
import { PipelineSection } from './PipelineSection'
import { getAgentColor } from '@/utils/agentColors'

// ─── Stat Card ─────────────────────────────────────────────────────────────────

function StatCard({
  title, value, sub, trend, trendValue, icon: Icon, gradient
}: {
  title: string
  value: string
  sub: string
  trend: 'up' | 'down'
  trendValue: string
  icon: React.ElementType
  gradient: string
}) {
  const isUp = trend === 'up'
  return (
    <div className="bg-card border border-border rounded-2xl p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-bold font-heading text-foreground mt-1 tabular-nums">{value}</p>
          <p className="text-xs text-text-secondary mt-0.5 font-normal">{sub}</p>
        </div>
        <div className={cn('flex h-10 w-10 items-center justify-center rounded-full text-white shadow-xs shrink-0', gradient)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className={cn(
 'mt-3 flex items-center gap-1.5 text-xs font-semibold',
        isUp ? 'text-success ' : 'text-destructive'
      )}>
        {isUp ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
        <span>{trendValue}</span> <span className="text-text-tertiary font-normal">vs last month</span>
      </div>
    </div>
  )
}

// ─── Custom Tooltips ───────────────────────────────────────────────────────────

function LeadsTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl bg-card border border-border shadow-lg p-3 text-xs">
      <p className="font-semibold text-foreground mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 py-0.5">
          <span className="inline-block h-2 w-2 rounded-full" style={{ background: p.color }} />
          <span className="text-text-secondary capitalize">{p.name}:</span>
          <span className="font-semibold text-foreground">{p.value}</span>
        </div>
      ))}
    </div>
  )
}

function RevenueTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl bg-card border border-border shadow-lg p-3 text-xs">
      <p className="font-semibold text-foreground mb-1">{label}</p>
      <p className="text-brand font-bold">₹{((payload[0]?.value as number) / 1000).toFixed(0)}K</p>
    </div>
  )
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

const PERIODS = ['This Month', 'Last 6M', 'This Year', 'All Time']

export default function AnalyticsPage() {
  const [period, setPeriod] = useState('This Year')
  const [realData, setRealData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      try {
        const data = await getAnalyticsData()
        setRealData(data)
      } catch (err) {
        console.error('Error fetching analytics:', err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  // ── Data selection ──
  const activeMonthlyLeads = realData?.monthlyLeads || []
  const activeConversionRateData = realData?.conversionRateData || []
  const activeLeadSourceData = realData?.leadSourceData || []
  const activeStageData = realData?.stageData || []
  const activeWeeklyActivity = realData?.weeklyActivity || []
  const activeDealValueRanges = realData?.dealValueRanges || []
  const activeTopPerformers = realData?.topPerformers || []

  const totalLeads = activeMonthlyLeads.reduce((s: number, m: any) => s + m.leads, 0)
  const totalConverted = activeMonthlyLeads.reduce((s: number, m: any) => s + m.converted, 0)
  const totalRevenue = activeMonthlyLeads.reduce((s: number, m: any) => s + m.revenue, 0)
  const convRate = totalLeads > 0 ? ((totalConverted / totalLeads) * 100).toFixed(1) : '0.0'

  if (isLoading) {
    return (
      <RoleGuard allowedFeatures={['analytics']}>
        <div className="flex h-screen items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand"></div>
        </div>
      </RoleGuard>
    )
  }

  return (
    <RoleGuard allowedFeatures={['analytics']}>
      <div className="flex flex-col flex-1 gap-6 font-sans max-w-[1400px] mx-auto w-full pb-10">

      {/* ── Header ── */}
      <PageHeader
        title="Analytics & Reports"
        description="Track revenue performance and conversion metrics across your pipeline"
        icon={<BarChart2 className="h-6 w-6 text-brand" />}
        actions={
          <div className="flex items-center gap-1.5 bg-muted rounded-xl p-1 w-full sm:w-auto overflow-x-auto no-scrollbar shrink-0 border border-border ">
            {PERIODS.map(p => (
              // TODO: Migrate raw button to shared <Button> component later (complex styling)
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={cn(
 'px-3.5 py-1.5 rounded-lg text-xs font-semibold font-heading transition-all cursor-pointer',
                  period === p
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-text-secondary hover:text-foreground '
                )}
              >
                {p}
              </button>
            ))}
          </div>
        }
      />

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Leads"
          value={totalLeads.toLocaleString()}
          sub="Across all channels"
          trend="up" trendValue="+18.4%"
          icon={Users}
          gradient="bg-info"
        />
        <StatCard
          title="Converted"
          value={totalConverted.toLocaleString()}
          sub="Won deals"
          trend="up" trendValue="+22.1%"
          icon={Target}
          gradient="bg-success"
        />
        <StatCard
          title="Conv. Rate"
          value={`${convRate}%`}
          sub="Lead-to-close ratio"
          trend="up" trendValue="+3.2%"
          icon={Activity}
          gradient="bg-purple"
        />
        <StatCard
          title="Total Revenue"
          value={`₹${(totalRevenue / 100000).toFixed(1)}L`}
          sub="Cumulative deal value"
          trend="up" trendValue="+31.6%"
          icon={DollarSign}
          gradient="bg-warning"
        />
      </div>

      {/* ── Row 1: Lead Volume + Revenue Trend ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Lead Volume Chart */}
        <Card className="lg:col-span-2 bg-card border-border shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold text-foreground">Lead Volume</CardTitle>
                <CardDescription className="text-xs text-text-secondary mt-0.5">Monthly leads, converted & lost</CardDescription>
              </div>
              <Badge className="bg-brand-soft text-brand border-brand-soft text-xs">12 months</Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={activeMonthlyLeads} barGap={2} barCategoryGap="28%">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--crm-border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--crm-text-tertiary)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--crm-text-tertiary)' }} axisLine={false} tickLine={false} width={28} />
                <Tooltip content={<LeadsTooltip />} cursor={{ fill: 'var(--crm-surface-2)' }} />
                <Bar dataKey="leads" name="Leads" fill="var(--crm-accent)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="converted" name="Converted" fill="var(--crm-green)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="lost" name="Lost" fill="var(--crm-red)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-5 mt-2 pl-7">
              {[['Leads', 'var(--crm-accent)'], ['Converted', 'var(--crm-green)'], ['Lost', 'var(--crm-red)']].map(([label, color]) => (
                <div key={label} className="flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: color }} />
                  <span className="text-xs text-text-secondary">{label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Revenue Trend */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-foreground">Revenue Trend</CardTitle>
            <CardDescription className="text-xs text-text-secondary">Cumulative deal value (₹)</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={activeMonthlyLeads}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--crm-purple)" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="var(--crm-purple)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--crm-border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--crm-text-tertiary)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--crm-text-tertiary)' }} axisLine={false} tickLine={false} width={32}
                  tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                <Tooltip content={<RevenueTooltip />} />
                <Area type="monotone" dataKey="revenue" name="Revenue"
                  stroke="var(--crm-purple)" strokeWidth={2.5} fill="url(#revGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* ── Row 2: Conversion Rate + Sources + Stage Funnel ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Conversion Rate */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-foreground">Conversion Rate</CardTitle>
            <CardDescription className="text-xs text-text-secondary">Actual vs 45% target</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={activeConversionRateData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--crm-border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--crm-text-tertiary)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--crm-text-tertiary)' }} axisLine={false} tickLine={false} width={28}
                  tickFormatter={(v) => `${v}%`} domain={[35, 58]} />
                <Tooltip
                  formatter={(v: number, n) => [`${v}%`, n === 'rate' ? 'Actual' : 'Target']}
                  contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                />
                <Line type="monotone" dataKey="target" stroke="var(--crm-border)" strokeWidth={2}
                  strokeDasharray="5 5" dot={false} name="target" />
                <Line type="monotone" dataKey="rate" stroke="var(--crm-accent)" strokeWidth={2.5}
                  dot={{ r: 3, fill: 'var(--crm-accent)', strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: 'var(--crm-accent)' }} name="rate" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Lead Sources Pie */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-foreground">Lead Sources</CardTitle>
            <CardDescription className="text-xs text-text-secondary">Where leads come from</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-center gap-3">
              <ResponsiveContainer width={130} height={150}>
                <PieChart>
                  <Pie data={activeLeadSourceData} cx="50%" cy="50%" innerRadius={38} outerRadius={58}
                    dataKey="value" paddingAngle={3} stroke="none">
                    {activeLeadSourceData.map((entry: any, i: number) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v: number) => [v, 'Leads']}
                    contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-1.5 flex-1">
                {activeLeadSourceData.map((s: any) => {
                  const total = activeLeadSourceData.reduce((a: number, b: any) => a + b.value, 0)
                  const pct = total > 0 ? ((s.value / total) * 100).toFixed(0) : '0'
                  return (
                    <div key={s.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full inline-block" style={{ background: s.color }} />
                        <span className="text-xs text-text-secondary">{s.name}</span>
                      </div>
                      <span className="text-xs font-semibold text-foreground">{pct}%</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pipeline Stage Funnel */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-foreground">Pipeline Stages</CardTitle>
            <CardDescription className="text-xs text-text-secondary">Leads by current stage</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2 mt-1">
              {activeStageData.map((s: any) => {
                const max = activeStageData.length > 0 ? activeStageData[0].count : 0
                const pct = max > 0 ? (s.count / max) * 100 : 0
                return (
                  <div key={s.stage} className="flex items-center gap-2">
                    <span className="text-xs text-text-secondary w-20 shrink-0">{s.stage}</span>
                    <div className="flex-1 h-5 bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                        style={{ width: `${pct}%`, background: s.color }}
                      >
                        <span className="text-xs text-white font-bold">{s.count}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Row 3: Weekly Activity + Deal Range + Top Performers ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Weekly Activity */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-foreground">Weekly Activity</CardTitle>
            <CardDescription className="text-xs text-text-secondary">Calls, emails & meetings per day</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={activeWeeklyActivity} barGap={2}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--crm-border)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--crm-text-tertiary)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--crm-text-tertiary)' }} axisLine={false} tickLine={false} width={24} />
                <Tooltip content={<LeadsTooltip />} cursor={{ fill: 'var(--crm-surface-2)' }} />
                <Bar dataKey="calls" name="Calls" fill="var(--crm-accent)" radius={[3, 3, 0, 0]} />
                <Bar dataKey="emails" name="Emails" fill="var(--crm-purple)" radius={[3, 3, 0, 0]} />
                <Bar dataKey="meetings" name="Meetings" fill="var(--crm-cyan)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Deal Value Distribution */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-foreground">Deal Value Distribution</CardTitle>
            <CardDescription className="text-xs text-text-secondary">Leads by deal size bracket</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={activeDealValueRanges} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--crm-border)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12, fill: 'var(--crm-text-tertiary)' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="range" type="category" tick={{ fontSize: 12, fill: 'var(--crm-text-tertiary)' }} axisLine={false} tickLine={false} width={60} />
                <Tooltip
                  formatter={(v: number) => [v, 'Leads']}
                  contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12 }}
                  cursor={{ fill: 'var(--crm-surface-2)' }}
                />
                <Bar dataKey="count" fill="var(--crm-accent)" radius={[0, 4, 4, 0]}>
                  {activeDealValueRanges.map((_: any, i: number) => (
                    <Cell key={i} fill={`hsl(${239 + i * 12}, ${70 - i * 4}%, ${55 + i * 3}%)`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Performers */}
        <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
          <div className="pb-3 border-b border-border ">
            <h3 className="text-sm font-bold font-heading text-foreground ">Top Closers</h3>
            <p className="text-xs text-text-secondary font-normal">Best sales representatives this period</p>
          </div>
          <div className="space-y-3.5 mt-4">
            {activeTopPerformers.map((rep: any, i: number) => {
              const convPct = Math.round((rep.converted / rep.leads) * 100)
              const colors = getAgentColor(rep.name || i)
              return (
                <div key={rep.name} className="flex items-center gap-3">
                  <div 
                    className="flex h-9 w-9 items-center justify-center rounded-full text-white text-xs font-bold font-heading shrink-0 shadow-xs"
                    style={{ backgroundColor: colors.bg }}
                  >
                    {rep.avatar || rep.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold font-heading text-foreground truncate">{rep.name}</p>
                      <span className="text-xs font-bold font-heading text-success shrink-0 ml-2 tabular-nums">{convPct}%</span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-text-secondary font-normal">{rep.leads} leads</span>
                      <span className="text-xs text-text-tertiary ">·</span>
                      <span className="text-xs text-text-tertiary font-medium tabular-nums">₹{(rep.revenue / 1000).toFixed(0)}K</span>
                    </div>
                    <div className="mt-1.5 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-500" 
                        style={{ width: `${convPct}%`, backgroundColor: colors.bg }} 
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <PipelineSection />
    </div>
    </RoleGuard>
  )
}
