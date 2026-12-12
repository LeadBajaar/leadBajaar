'use client'

import { cn } from '@/lib/utils'
import Link from 'next/link'
import { PageHeader } from "@/components/page-header/PageHeader"

import { useState, useEffect, Fragment } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { StatCard } from '@/components/ui/stat-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { adminApi } from '@/lib/api'
import { toast } from 'sonner'
import { 
  Mail, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldCheck, 
  History, 
  Loader2,
  ExternalLink,
  Search,
  Zap,
  RefreshCw,
  Power
} from 'lucide-react'
import { format } from 'date-fns'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"

export default function AdminEmailPage() {
  const [stats, setStats] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [expandedCompanies, setExpandedCompanies] = useState<number[]>([])
  const [isToggling, setIsToggling] = useState<number | null>(null)

  const [isTogglingCompany, setIsTogglingCompany] = useState<number | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [filterStatus, setFilterStatus] = useState('all')

  const fetchStats = async (searchStr = searchTerm, pageNum = page, limitNum = limit, statusFilter = filterStatus) => {
    try {
      setIsRefreshing(true)
      const data = await adminApi.getEmailStats(searchStr, pageNum, limitNum, statusFilter)
      setStats(data)
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch email statistics')
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  const handleToggleCompanyEmail = async (id: number) => {
    try {
      setIsTogglingCompany(id)
      const res = await adminApi.toggleCompanyEmail(id)
      toast.success(res.message)
      fetchStats(searchTerm, page, limit, filterStatus)
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setIsTogglingCompany(null)
    }
  }

  useEffect(() => {
    fetchStats(searchTerm, page, limit, filterStatus)
  }, [])

  // Handle Search Debounce
  useEffect(() => {
    if (isLoading) return
    const timer = setTimeout(() => {
      setPage(1)
      fetchStats(searchTerm, 1, limit, filterStatus)
    }, 500)
    return () => clearTimeout(timer)
  }, [searchTerm])

  useEffect(() => {
    if (isLoading) return
    fetchStats(searchTerm, page, limit, filterStatus)
  }, [page, limit, filterStatus])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    )
  }

  const systemUsedPercentage = stats ? (stats.system_sent / (stats.total_sent || 1)) * 100 : 0
  const customUsedPercentage = stats ? (stats.custom_sent / (stats.total_sent || 1)) * 100 : 0
  const failureRate = stats ? (stats.total_failed / ((stats.total_sent + stats.total_failed) || 1)) * 100 : 0

  const toggleCompany = (id: number) => {
    setExpandedCompanies(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    )
  }

  const handleToggleNotification = async (userId: number, type: 'new_lead' | 'meeting_booked') => {
    try {
      setIsToggling(userId)
      const res = await adminApi.toggleUserNotification(userId, type)
      toast.success(res.message)
      fetchStats(searchTerm, page, limit, filterStatus)
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setIsToggling(null)
    }
  }

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6 max-w-[1400px] mx-auto w-full pb-10">
      <PageHeader
        title="Email Infrastructure Monitoring"
        description="Track platform-wide email usage, system SES health, and delivery issues."
        icon={<Mail className="h-5 w-5" />}
        actions={
          <Button 
            variant="outline" 
            onClick={() => fetchStats(searchTerm, page, limit, filterStatus)} 
            disabled={isRefreshing}
            className="w-full sm:w-auto gap-2 bg-card border-border text-text-secondary hover:text-foreground"
          >
            <RefreshCw className={isRefreshing ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
            {isRefreshing ? 'Refreshing...' : 'Refresh Stats'}
          </Button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="All-Time Sent" tone="info" icon={Mail}
          value={stats?.total_sent?.toLocaleString()}
          hint={<span className="inline-flex items-center gap-1 font-semibold text-success"><Zap className="h-3 w-3" />{(stats?.monthly_sent || 0).toLocaleString()} this month</span>}
        />
        <StatCard
          label="System (SES) Usage" tone="success" icon={CheckCircle2}
          value={stats?.system_sent?.toLocaleString()}
          hint={<span className="mt-2 block space-y-1.5"><Progress value={systemUsedPercentage} className="h-1.5 bg-card" indicatorClassName="bg-success" /><span className="block">{systemUsedPercentage.toFixed(1)}% of total traffic</span></span>}
        />
        <StatCard
          label="Custom SMTP Usage" tone="purple" icon={ShieldCheck}
          value={stats?.custom_sent?.toLocaleString()}
          hint={<span className="mt-2 block space-y-1.5"><Progress value={customUsedPercentage} className="h-1.5 bg-card" indicatorClassName="bg-purple" /><span className="block">{customUsedPercentage.toFixed(1)}% of total traffic</span></span>}
        />
        <StatCard
          label="Failed Deliveries" tone={failureRate > 5 ? "danger" : "warning"} icon={AlertTriangle}
          value={stats?.total_failed?.toLocaleString()}
          hint={<span className="mt-2 block space-y-1.5"><Progress value={Math.min(100, failureRate * 10)} className="h-1.5 bg-card" indicatorClassName={failureRate > 5 ? "bg-destructive" : "bg-warning"} /><span className="block">{failureRate.toFixed(1)}% failure rate &middot; threshold 5%</span></span>}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Users Table */}
        <Card className="lg:col-span-2 overflow-hidden">
          <CardHeader className="border-b border-border">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
               <div>
                  <CardTitle className="text-sm font-semibold">Platform Companies</CardTitle>
                  <CardDescription className="text-text-secondary">Monitor email volume and manage global suspension toggles.</CardDescription>
               </div>
               <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                 <div className="relative flex-1 md:w-64">
                   <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-text-secondary" />
                   <Input
                     placeholder="Search workspace..."
                     className="pl-9 bg-card border-border"
                     value={searchTerm}
                     onChange={(e) => setSearchTerm(e.target.value)}
                   />
                 </div>
                 <div className="w-32">
                   <Select value={filterStatus} onValueChange={(val) => { setFilterStatus(val); setPage(1); }}>
                     <SelectTrigger className="h-10 text-xs">
                       <SelectValue placeholder="Status" />
                     </SelectTrigger>
                     <SelectContent>
                       <SelectItem value="all">All Status</SelectItem>
                       <SelectItem value="enabled">Enabled</SelectItem>
                       <SelectItem value="disabled">Disabled</SelectItem>
                     </SelectContent>
                   </Select>
                 </div>
                 <Badge variant="outline" className="bg-brand-soft text-primary border-brand-soft font-bold hidden sm:flex">MONTHLY CAP</Badge>
               </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="w-[30px]"></TableHead>
                    <TableHead className="text-text-secondary font-bold text-[11px] uppercase tracking-widest">Company</TableHead>
                    <TableHead className="text-text-secondary font-bold text-[11px] uppercase tracking-widest">Plan</TableHead>
                    <TableHead className="text-text-secondary font-bold text-[11px] uppercase tracking-widest">Usage</TableHead>
                    <TableHead className="text-text-secondary font-bold text-[11px] uppercase tracking-widest text-right pr-6">Controls</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                    {stats?.companies?.data?.map((company: any) => (
                      <Fragment key={company.id}>
                        <TableRow 
                          className={cn(
 "border-border transition-colors cursor-pointer",
                            expandedCompanies.includes(company.id) ? "bg-muted" : "hover:bg-muted"
                          )}
                          onClick={() => toggleCompany(company.id)}
                        >
                          <TableCell>
                             <div className="flex items-center justify-center">
                                <Search className={cn("h-3 w-3 transition-transform duration-200 text-text-secondary", expandedCompanies.includes(company.id) && "rotate-90 text-primary")} />
                             </div>
                          </TableCell>
                          <TableCell className="font-medium">
                             <div className="flex flex-col">
                                <span className="text-foreground text-sm font-bold tracking-tight">{company.name}</span>
                                <span className="text-[10px] text-text-secondary uppercase tracking-widest font-bold">ID: {company.id}</span>
                             </div>
                          </TableCell>
                          <TableCell>
                             <Badge variant="secondary" className="text-[10px] bg-secondary text-text-secondary border-border font-bold uppercase">
                                {company.plan || 'Free'}
                             </Badge>
                          </TableCell>
                          <TableCell>
                             <div className="flex flex-col">
                                <span className="text-xs font-bold text-foreground">{(company.monthly_email_count || 0).toLocaleString()}</span>
                                <span className="text-[9px] text-text-secondary uppercase font-bold tracking-tighter">Sent this month</span>
                             </div>
                          </TableCell>
                          <TableCell className="text-right pr-6">
                             <div className="flex justify-end items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                {!company.is_email_enabled && (
                                  <Badge variant="danger" className="text-[9px] h-5 font-bold uppercase tracking-tighter">DISABLED</Badge>
                                )}
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  disabled={isTogglingCompany === company.id}
                                  onClick={() => handleToggleCompanyEmail(company.id)}
                                  className={cn(
 "h-8 w-8 rounded-lg transition-all",
                                    company.is_email_enabled 
                                      ? "text-success hover:text-success hover:bg-success-bg" 
                                      : "text-destructive hover:text-destructive hover:bg-destructive-bg"
                                  )}
                                  title={company.is_email_enabled ? "Suspend all emails for this company" : "Activate email services"}
                                >
                                  {isTogglingCompany === company.id ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Power className="h-4 w-4" />
                                  )}
                                </Button>
                                <Link href={`/agency?companyId=${company.id}`}>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-text-secondary hover:text-primary hover:bg-brand-hover rounded-lg">
                                    <ExternalLink className="h-4 w-4" />
                                  </Button>
                                </Link>
                             </div>
                          </TableCell>
                        </TableRow>
                      
                      {/* Expanded Row for User Management */}
                      {expandedCompanies.includes(company.id) && (
                        <TableRow className="bg-muted border-border hover:bg-muted">
                          <TableCell colSpan={5} className="p-4">
                             <div className="space-y-4 px-2">
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-border pb-2">
                                   <div className="flex items-center gap-2">
                                      <div className="h-1 w-4 bg-primary rounded-full" />
                                      <h4 className="text-[10px] font-bold text-primary uppercase tracking-widest">Workspace Users & Email Toggles</h4>
                                   </div>
                                   <p className="text-[10px] text-text-secondary ">Toggle "Stop" to prevent Lead Notification emails for specific agents.</p>
                                </div>
                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-2">
                                   {(() => {
                                     // Merge owner and members, deduplicate by ID
                                     const allUsers = [...(company.members || [])]
                                     if (company.owner && !allUsers.find(u => u.id === company.owner.id)) {
                                       allUsers.unshift({
                                         ...company.owner,
                                         name: `${company.owner.name} (Owner)`,
                                         notification_settings: company.owner.notification_settings || {}
                                       })
                                     }

                                     return allUsers.map((user: any) => {
                                       const leadEnabled = user.notification_settings?.email_notifications?.new_lead === true;
                                       const meetingEnabled = user.notification_settings?.email_notifications?.meeting_booked === true;
                                       return (
                                         <div key={user.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-card p-3 rounded-xl border border-border shadow-sm gap-3">
                                            <div className="flex items-center gap-3">
                                               <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold text-text-secondary">
                                                  {user.name[0]?.toUpperCase()}
                                               </div>
                                               <div className="min-w-0">
                                                  <p className="text-xs font-bold text-foreground truncate">{user.name}</p>
                                                  <p className="text-[10px] text-text-secondary truncate">{user.email}</p>
                                               </div>
                                            </div>
                                            <div className="flex items-center gap-2 w-full sm:w-auto">
                                              <Button
                                                size="sm"
                                                variant={leadEnabled ? "destructive" : "outline"}
                                                disabled={isToggling === user.id}
                                                onClick={(e) => { e.stopPropagation(); handleToggleNotification(user.id, 'new_lead'); }}
                                                className={cn(
 "h-7 text-[9px] font-bold px-3 flex-1 sm:flex-none",
                                                  leadEnabled 
                                                    ? "bg-success-bg text-success hover:bg-destructive-bg hover:text-destructive hover:border-destructive"
                                                    : "border-border text-text-secondary hover:bg-success-bg hover:text-success hover:border-success"
                                                )}
                                              >
                                                {leadEnabled ? "Leads: ON" : "Leads: OFF"}
                                              </Button>
                                              <Button
                                                size="sm"
                                                variant={meetingEnabled ? "destructive" : "outline"}
                                                disabled={isToggling === user.id}
                                                onClick={(e) => { e.stopPropagation(); handleToggleNotification(user.id, 'meeting_booked'); }}
                                                className={cn(
 "h-7 text-[9px] font-bold px-3 flex-1 sm:flex-none",
                                                  meetingEnabled 
                                                    ? "bg-brand-soft text-brand hover:bg-destructive-bg hover:text-destructive hover:border-destructive"
                                                    : "border-border text-text-secondary hover:bg-brand-soft hover:text-primary hover:border-brand-soft"
                                                )}
                                              >
                                                {meetingEnabled ? "Meeting: ON" : "Meeting: OFF"}
                                              </Button>
                                            </div>
                                         </div>
                                       )
                                     })
                                   })()}
                                   {(!company.members?.length && !company.owner) && (
                                     <p className="text-[10px] text-text-secondary py-2 pl-2">No users found for this workspace.</p>
                                   )}
                                </div>
                             </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  ))}
                </TableBody>
              </Table>
            </div>
            {stats?.companies && stats.companies.last_page > 1 && (
              <div className="p-4 border-t border-border bg-muted">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious 
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        className={page === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                    <PaginationItem>
                      <span className="text-sm font-medium text-text-secondary px-4">
                        Page {stats.companies.current_page} of {stats.companies.last_page}
                      </span>
                    </PaginationItem>
                    <PaginationItem>
                      <PaginationNext 
                        onClick={() => setPage(p => Math.min(stats.companies.last_page, p + 1))}
                        className={page === stats.companies.last_page ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Errors */}
        <Card className="overflow-hidden flex flex-col">
          <CardHeader className="border-b border-border">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
               <History className="h-4 w-4 text-destructive" />
               Recent Failures
            </CardTitle>
            <CardDescription className="text-text-secondary">Last 20 blocked or failed emails.</CardDescription>
          </CardHeader>
          <CardContent className="p-0 flex-1 overflow-y-auto max-h-[500px] custom-scrollbar">
            <div className="divide-y divide-border">
               {stats?.recent_errors?.length === 0 ? (
                 <div className="p-12 text-center">
                    <CheckCircle2 className="h-10 w-10 text-success mx-auto mb-3 opacity-20" />
                    <p className="text-text-secondary font-medium">No recent errors detected.</p>
                 </div>
               ) : (
                 stats?.recent_errors?.map((err: any) => (
                   <div key={err.id} className="p-4 hover:bg-muted transition-colors">
                      <div className="flex justify-between items-start mb-1">
                         <p className="text-xs font-bold text-foreground max-w-[180px] overflow-hidden text-ellipsis whitespace-nowrap">{err.recipient_email}</p>
                         <span className="text-[10px] text-text-secondary font-mono">{format(new Date(err.created_at), 'hh:mm:ss a')}</span>
                      </div>
                      <p className="text-[10px] font-bold text-primary capitalize mb-1">{err.company?.name || 'Unknown Company'}</p>
                      <div className="bg-destructive-bg border border-destructive rounded p-2 mt-2">
                        <p className="text-[10px] text-destructive font-medium leading-tight">{err.error || 'Connection timed out or limit exceeded.'}</p>
                      </div>
                   </div>
                 ))
               )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Infrastructure Note */}
      <div className="bg-brand-soft border border-brand-soft rounded-2xl p-4 flex items-start gap-4">
         <div className="h-10 w-10 shrink-0 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
            <ShieldCheck className="h-5 w-5 text-white" />
         </div>
         <div className="space-y-1">
            <p className="text-sm font-bold text-foreground">System Performance Note</p>
            <p className="text-xs text-text-secondary leading-relaxed">
              All "System" emails are routed via the AWS SES Primary Identity. High failure rates (above 5%) on the system channel may risk platform-wide IP reputation. Consider suspending companies with suspicious error logs to protect the system's deliverability.
            </p>
         </div>
      </div>
    </div>
  )
}
