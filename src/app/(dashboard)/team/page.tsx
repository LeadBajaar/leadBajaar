'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Shield, Users, Mail, UserPlus, MoreVertical, Star, ShieldCheck, User, Trash2, Edit, CheckCircle2, XCircle, Info, AlertCircle, Search } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { toast } from 'sonner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { teamApi } from '@/lib/api'
import { RoleGuard } from '@/components/RoleGuard'
import { handleError } from '@/utils/handleError'
import { getAgentColor } from '@/utils/agentColors'
import { PageHeader } from '@/components/page-header/PageHeader'

type Role = 'Admin' | 'Manager' | 'Agent'

interface TeamMember {
  id: string
  name: string
  email: string
  role: Role
  status: 'Active' | 'Invited' | 'Suspended'
  lastActive: string
}

interface Permission {
  name: string
  description: string
  admin: boolean
  manager: boolean
  agent: boolean
}

const permissions: Permission[] = [
  { name: 'Dashboard Access', description: 'View performance metrics (Agents see personal stats only)', admin: true, manager: true, agent: true },
  { name: 'Lead Management', description: 'Access assigned leads and update stages', admin: true, manager: true, agent: true },
  { name: 'Bulk Operations', description: 'Delete, export or update multiple leads at once', admin: true, manager: true, agent: false },
  { name: 'Team Settings', description: 'Invite, remove and manage team member roles', admin: true, manager: false, agent: false },
  { name: 'Integration Setup', description: 'Connect Facebook, WhatsApp and other services', admin: true, manager: false, agent: false },
  { name: 'Billing & Invoices', description: 'Manage subscription and view payment history', admin: true, manager: false, agent: false },
  { name: 'Reports Generation', description: 'Generate and download advanced performance reports', admin: true, manager: true, agent: false },
  { name: 'Live Chat Support', description: 'Respond to leads via live chat and chatbot', admin: true, manager: true, agent: true },
]

export default function TeamManagementPage() {
  const [members, setMembers] = useState<TeamMember[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<Role>('Agent')
  const [isInviting, setIsInviting] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchMembers = async () => {
    try {
      setIsLoading(true)
      const data = await teamApi.getMembers()
      setMembers(data)
    } catch (error: any) {
      handleError(error, { title: 'Failed to fetch team members' })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchMembers()
  }, [])

  const handleInvite = async () => {
    if (!inviteEmail) return
    try {
      setError(null)
      setIsInviting(true)
      await teamApi.inviteMember({ email: inviteEmail, role: inviteRole })
      setIsInviteModalOpen(false)
      setInviteEmail('')
      setInviteRole('Agent')
      toast.success(`An invitation has been sent to ${inviteEmail}`)
      fetchMembers()
    } catch (error: any) {
      handleError(error, { title: 'Invitation Failed' })
    } finally {
      setIsInviting(false)
    }
  }

  const handleUpdateRole = async () => {
    if (!editingMember) return
    try {
      setError(null)
      setIsUpdating(true)
      await teamApi.updateRole(editingMember.id, editingMember.role)
      setIsEditModalOpen(false)
      setEditingMember(null)
      toast.success("Member role has been successfully changed.")
      fetchMembers()
    } catch (error: any) {
      handleError(error, { title: 'Role Update Failed' })
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await teamApi.removeMember(id)
      toast.success("The team member has been successfully removed.")
      fetchMembers()
    } catch (error: any) {
      handleError(error, { title: 'Removal Failed' })
    }
  }

  const handleResendInvite = async (id: string) => {
    try {
      await teamApi.resendInvite(id)
      toast.success("Invitation has been resent successfully.")
    } catch (error: any) {
      handleError(error, { title: 'Failed to resend invitation' })
    }
  }

  const filteredMembers = members.filter(m => 
    (m.name || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
    (m.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getRoleBadge = (role: Role) => {
    switch (role) {
      case 'Admin':
        return (
          <Badge className="border-none rounded-full px-2.5 py-0.5 font-semibold text-white text-[11px] bg-purple shadow-xs flex w-fit items-center gap-1">
            <ShieldCheck className="h-3 w-3" />
            Admin
          </Badge>
        )
      case 'Manager':
        return (
          <Badge className="border-none rounded-full px-2.5 py-0.5 font-semibold text-white text-[11px] bg-warning shadow-xs flex w-fit items-center gap-1">
            <Star className="h-3 w-3" />
            Manager
          </Badge>
        )
      case 'Agent':
        return (
          <Badge className="border-none rounded-full px-2.5 py-0.5 font-semibold text-white text-[11px] bg-info shadow-xs flex w-fit items-center gap-1">
            <User className="h-3 w-3" />
            Agent
          </Badge>
        )
    }
  }

  return (
    <RoleGuard allowedFeatures={['team_management']}>
      <div className="flex flex-col gap-6 max-w-[1400px] mx-auto w-full pb-10 font-sans">
        
        {/* Header Bar */}
        <PageHeader
          title="Team Management"
          description="Manage organization members, assign roles, and configure access permissions"
          icon={<Users className="h-6 w-6 text-brand" />}
          actions={
            <Dialog open={isInviteModalOpen} onOpenChange={(v) => {
              setIsInviteModalOpen(v)
              if (!v) setError(null)
            }}>
              <DialogTrigger asChild>
                {/* TODO: Migrate raw button to shared <Button> component later (complex styling) */}
                <button className="w-full sm:w-auto px-4 py-2 bg-brand hover:bg-brand-hover text-white font-semibold text-xs rounded-xl shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer">
                  <UserPlus className="h-4 w-4 shrink-0" />
                  <span>Invite Member</span>
                </button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px] rounded-2xl border-border ">
                <DialogHeader>
                  <DialogTitle className="text-lg font-bold font-heading">Invite Team Member</DialogTitle>
                  <DialogDescription className="text-xs text-text-secondary ">
                    Send an email invitation to add a colleague to your workspace.
                  </DialogDescription>
                </DialogHeader>

                {error && (
                  <div className="bg-destructive-bg border border-destructive-border p-3 rounded-xl flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-destructive shrink-0" />
                    <p className="text-xs font-medium text-destructive ">{error}</p>
                  </div>
                )}

                <div className="grid gap-4 py-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-xs font-semibold text-foreground ">Email Address</Label>
                    <Input 
                      id="email" 
                      placeholder="colleague@company.com" 
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="h-10 rounded-xl bg-muted border-border text-xs font-medium"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="role" className="text-xs font-semibold text-foreground ">Assign Role</Label>
                    <Select value={inviteRole} onValueChange={(v: Role) => setInviteRole(v)}>
                      <SelectTrigger className="h-10 rounded-xl bg-muted border-border text-xs font-medium">
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-border ">
                        <SelectItem value="Admin" className="rounded-lg">
                          <div className="flex items-center gap-2 py-0.5">
                            <ShieldCheck className="h-4 w-4 text-purple" />
                            <div className="text-left">
                              <p className="font-semibold text-xs">Admin</p>
                              <p className="text-[10px] text-text-tertiary">Full workspace and billing control</p>
                            </div>
                          </div>
                        </SelectItem>
                        <SelectItem value="Manager" className="rounded-lg">
                          <div className="flex items-center gap-2 py-0.5">
                            <Star className="h-4 w-4 text-warning" />
                            <div className="text-left">
                              <p className="font-semibold text-xs">Manager</p>
                              <p className="text-[10px] text-text-tertiary">Manage leads, representatives & reports</p>
                            </div>
                          </div>
                        </SelectItem>
                        <SelectItem value="Agent" className="rounded-lg">
                          <div className="flex items-center gap-2 py-0.5">
                            <User className="h-4 w-4 text-info" />
                            <div className="text-left">
                              <p className="font-semibold text-xs">Agent</p>
                              <p className="text-[10px] text-text-tertiary">Access assigned leads and communications only</p>
                            </div>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <DialogFooter className="mt-4 gap-2">
                  <Button variant="ghost" onClick={() => setIsInviteModalOpen(false)} className="rounded-xl h-9 text-xs font-medium" disabled={isInviting}>Cancel</Button>
                  <Button onClick={handleInvite} className="rounded-xl h-9 text-xs font-semibold bg-brand hover:bg-brand-hover text-white px-5 shadow-xs" disabled={!inviteEmail || isInviting}>
                    {isInviting ? 'Sending...' : 'Send Invitation'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          }
        />

        {/* Quick KPI Strip (Unified Summary Bar) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-card rounded-2xl border border-border p-4 shadow-sm">
          <div className="flex items-center gap-3 p-2">
            <div className="h-10 w-10 flex items-center justify-center rounded-full bg-info text-white shadow-xs shrink-0">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider block">Total Members</span>
              <span className="text-xl font-bold font-heading text-foreground tabular-nums">{members.length}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2">
            <div className="h-10 w-10 flex items-center justify-center rounded-full bg-purple text-white shadow-xs shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider block">Admins</span>
              <span className="text-xl font-bold font-heading text-foreground tabular-nums">{members.filter(m => m.role === 'Admin').length}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2">
            <div className="h-10 w-10 flex items-center justify-center rounded-full bg-brand text-white shadow-xs shrink-0">
              <User className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider block">Agents</span>
              <span className="text-xl font-bold font-heading text-foreground tabular-nums">{members.filter(m => m.role === 'Agent').length}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2">
            <div className="h-10 w-10 flex items-center justify-center rounded-full bg-warning text-white shadow-xs shrink-0">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider block">Pending</span>
              <span className="text-xl font-bold font-heading text-foreground tabular-nums">{members.filter(m => m.status === 'Invited').length}</span>
            </div>
          </div>
        </div>

        {/* Tabs: Directory & Roles */}
        <Tabs defaultValue="directory" className="space-y-4 w-full">
          <TabsList className="bg-muted p-1 rounded-xl h-auto flex flex-row border border-border w-full sm:w-fit shrink-0">
            <TabsTrigger value="directory" className="flex-1 sm:flex-none rounded-lg px-5 py-1.5 text-xs font-semibold font-heading data-[state=active]:bg-card dark:data-[state=active]:bg-shell-bg data-[state=active]:shadow-xs transition-all">
              <Users className="h-3.5 w-3.5 mr-1.5 shrink-0" />
              <span>Directory</span>
            </TabsTrigger>
            <TabsTrigger value="roles" className="flex-1 sm:flex-none rounded-lg px-5 py-1.5 text-xs font-semibold font-heading data-[state=active]:bg-card dark:data-[state=active]:bg-shell-bg data-[state=active]:shadow-xs transition-all">
              <Shield className="h-3.5 w-3.5 mr-1.5 shrink-0" />
              <span>Roles & Permissions</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="directory" className="space-y-4">
            {/* Members Directory Card */}
            <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="border-b border-border bg-muted py-3.5 px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <h2 className="text-sm font-bold font-heading text-foreground ">Active Members</h2>
                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-tertiary" />
                  <Input 
                    placeholder="Search by name or email..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-8.5 bg-card border-border rounded-lg text-xs font-medium pl-8.5 shadow-xs"
                  />
                </div>
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <Table className="w-full">
                  <TableHeader className="bg-muted border-b border-border ">
                    <TableRow>
                      <TableHead className="font-semibold text-text-secondary uppercase tracking-wider text-[11px] py-3.5 pl-6">Member</TableHead>
                      <TableHead className="font-semibold text-text-secondary uppercase tracking-wider text-[11px] py-3.5">Role</TableHead>
                      <TableHead className="font-semibold text-text-secondary uppercase tracking-wider text-[11px] py-3.5">Status</TableHead>
                      <TableHead className="font-semibold text-text-secondary uppercase tracking-wider text-[11px] py-3.5">Last Active</TableHead>
                      <TableHead className="text-right font-semibold text-text-secondary uppercase tracking-wider text-[11px] py-3.5 pr-6">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-border ">
                    {filteredMembers.length > 0 ? (
                      filteredMembers.map((member) => {
                        const colors = getAgentColor(member.id);
                        return (
                          <TableRow key={member.id} className="hover:bg-muted transition-colors">
                            <TableCell className="py-3.5 pl-6">
                              <div className="flex items-center gap-3">
                                <div 
                                  className="h-10 w-10 rounded-full flex items-center justify-center text-white font-bold font-heading text-sm shadow-xs shrink-0"
                                  style={{ backgroundColor: colors.bg }}
                                >
                                  {member.name ? member.name.charAt(0).toUpperCase() : member.email.charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                  <p className="font-semibold font-heading text-foreground text-sm truncate">{member.name || 'Invited User'}</p>
                                  <p className="text-xs text-text-secondary font-normal truncate">{member.email}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              {getRoleBadge(member.role)}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className={cn("h-2 w-2 rounded-full", 
                                  member.status === 'Active' ? 'bg-success' : 
                                  member.status === 'Invited' ? 'bg-warning-bg' : 'bg-destructive'
                                )} />
                                <span className="text-xs font-medium text-foreground ">{member.status}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-xs text-text-secondary font-normal">
                              {member.lastActive}
                            </TableCell>
                            <TableCell className="text-right pr-6">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-muted rounded-lg text-text-tertiary hover:text-foreground ">
                                    <span className="sr-only">Open menu</span>
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-44 rounded-xl border-border shadow-lg bg-card p-1">
                                  <DropdownMenuLabel className="font-semibold text-[10.5px] uppercase tracking-wider text-text-tertiary px-2 py-1">Manage Member</DropdownMenuLabel>
                                  <DropdownMenuSeparator className="bg-muted " />
                                  <DropdownMenuItem 
                                    className="cursor-pointer text-xs font-medium py-1.5 px-2.5 rounded-lg text-foreground hover:bg-muted "
                                    onClick={() => {
                                      setEditingMember({...member})
                                      setIsEditModalOpen(true)
                                    }}
                                  >
                                    <Edit className="mr-2 h-3.5 w-3.5 text-text-tertiary" /> Edit Role
                                  </DropdownMenuItem>
                                  {member.status === 'Invited' && (
                                    <DropdownMenuItem 
                                      className="cursor-pointer text-xs font-medium py-1.5 px-2.5 rounded-lg text-info hover:bg-info-bg "
                                      onClick={() => handleResendInvite(member.id)}
                                    >
                                      <Mail className="mr-2 h-3.5 w-3.5" /> Resend Invite
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuItem 
                                    className="cursor-pointer text-xs font-medium py-1.5 px-2.5 text-destructive hover:bg-destructive-bg rounded-lg"
                                    onClick={() => handleDelete(member.id)}
                                  >
                                    <Trash2 className="mr-2 h-3.5 w-3.5" /> Remove User
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        )
                      })
                    ) : isLoading ? (
                      Array.from({ length: 4 }).map((_, i) => (
                        <TableRow key={i}>
                          <TableCell className="py-3.5 pl-6">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-full bg-secondary animate-pulse shrink-0" />
                              <div className="space-y-1.5 flex-1">
                                <div className="h-3.5 w-28 bg-secondary rounded animate-pulse" />
                                <div className="h-2.5 w-40 bg-secondary rounded animate-pulse" />
                              </div>
                            </div>
                          </TableCell>
                          <TableCell><div className="h-5 w-16 bg-secondary rounded-full animate-pulse" /></TableCell>
                          <TableCell><div className="h-4 w-16 bg-secondary rounded animate-pulse" /></TableCell>
                          <TableCell><div className="h-4 w-20 bg-secondary rounded animate-pulse" /></TableCell>
                          <TableCell className="text-right pr-6"><div className="h-7 w-7 bg-secondary rounded-lg ml-auto animate-pulse" /></TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="h-28 text-center text-text-secondary text-xs font-normal">
                          No team members found matching your search.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Card View */}
              <div className="md:hidden p-4 space-y-3">
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="bg-muted border border-border rounded-xl p-4 space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-secondary animate-pulse shrink-0" />
                        <div className="space-y-1.5 flex-1">
                          <div className="h-3.5 w-28 bg-secondary rounded animate-pulse" />
                          <div className="h-2.5 w-36 bg-secondary rounded animate-pulse" />
                        </div>
                      </div>
                    </div>
                  ))
                ) : filteredMembers.length > 0 ? (
                  filteredMembers.map((member) => {
                    const colors = getAgentColor(member.id);
                    return (
                      <div key={member.id} className="bg-card border border-border rounded-xl p-4 space-y-3 shadow-xs">
                        <div className="flex justify-between items-start gap-3">
                          <div className="flex items-center gap-3">
                            <div 
                              className="h-10 w-10 shrink-0 rounded-full flex items-center justify-center text-white font-bold font-heading text-sm shadow-xs"
                              style={{ backgroundColor: colors.bg }}
                            >
                              {member.name ? member.name.charAt(0).toUpperCase() : member.email.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold font-heading text-sm text-foreground leading-tight">{member.name || 'Invited User'}</p>
                              <p className="text-xs text-text-secondary mt-0.5 truncate max-w-[160px]">{member.email}</p>
                            </div>
                          </div>
                          {getRoleBadge(member.role)}
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-border text-xs">
                          <div>
                            <span className="text-[10px] text-text-tertiary uppercase font-semibold block mb-0.5">Status</span>
                            <div className="flex items-center gap-1.5">
                              <div className={cn("h-2 w-2 rounded-full", member.status === 'Active' ? 'bg-success' : member.status === 'Invited' ? 'bg-warning-bg' : 'bg-destructive')} />
                              <span className="font-medium text-foreground ">{member.status}</span>
                            </div>
                          </div>
                          <div>
                            <span className="text-[10px] text-text-tertiary uppercase font-semibold block mb-0.5">Last Active</span>
                            <span className="font-normal text-text-secondary ">{member.lastActive}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-end pt-2 border-t border-border gap-2">
                          <Button 
                            onClick={() => {
                              setEditingMember({...member})
                              setIsEditModalOpen(true)
                            }}
                            variant="outline" 
                            size="sm" 
                            className="h-7 text-xs font-semibold rounded-lg"
                          >
                            <Edit className="h-3 w-3 mr-1" /> Edit
                          </Button>
                          {member.status === 'Invited' && (
                            <Button 
                              onClick={() => handleResendInvite(member.id)}
                              variant="outline" 
                              size="sm" 
                              className="h-7 text-xs font-semibold text-info rounded-lg"
                            >
                              <Mail className="h-3 w-3 mr-1" /> Resend
                            </Button>
                          )}
                          <Button 
                            onClick={() => handleDelete(member.id)}
                            variant="ghost" 
                            size="sm" 
                            className="h-7 w-7 p-0 text-destructive hover:bg-destructive-bg rounded-lg"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <div className="flex flex-col items-center justify-center space-y-2 py-8 text-text-tertiary">
                    <Users className="h-8 w-8 opacity-40" />
                    <p className="text-xs font-medium">No team members found</p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="roles" className="space-y-6">
            {/* Permissions Matrix */}
            <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="border-b border-border py-3.5 px-6 bg-muted ">
                <h2 className="text-sm font-bold font-heading text-foreground ">Permissions Matrix</h2>
                <p className="text-xs text-text-secondary font-normal">Granular access breakdown for each user tier.</p>
              </div>

              <div className="overflow-x-auto">
                <Table className="w-full">
                  <TableHeader className="bg-muted border-b border-border ">
                    <TableRow>
                      <TableHead className="font-semibold text-text-tertiary py-3.5 pl-6 text-xs uppercase tracking-wider">Feature / Module</TableHead>
                      <TableHead className="text-center font-bold font-heading text-purple text-xs py-3.5">Admin</TableHead>
                      <TableHead className="text-center font-bold font-heading text-warning text-xs py-3.5">Manager</TableHead>
                      <TableHead className="text-center font-bold font-heading text-info text-xs py-3.5">Agent</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-border ">
                    {permissions.map((perm, idx) => (
                      <TableRow key={idx} className="hover:bg-muted transition-colors">
                        <TableCell className="py-3.5 pl-6">
                          <p className="font-semibold font-heading text-xs text-foreground ">{perm.name}</p>
                          <p className="text-xs text-text-secondary font-normal leading-tight mt-0.5">{perm.description}</p>
                        </TableCell>
                        <TableCell className="text-center">
                          {perm.admin ? <CheckCircle2 className="h-4 w-4 text-text-tertiary mx-auto" /> : <XCircle className="h-4 w-4 text-text-tertiary mx-auto" />}
                        </TableCell>
                        <TableCell className="text-center">
                          {perm.manager ? <CheckCircle2 className="h-4 w-4 text-text-tertiary mx-auto" /> : <XCircle className="h-4 w-4 text-text-tertiary mx-auto" />}
                        </TableCell>
                        <TableCell className="text-center">
                          {perm.agent ? <CheckCircle2 className="h-4 w-4 text-text-tertiary mx-auto" /> : <XCircle className="h-4 w-4 text-text-tertiary mx-auto" />}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="bg-muted border-t border-border p-4 px-6 flex items-start gap-3">
                <Info className="h-4 w-4 text-info shrink-0 mt-0.5" />
                <p className="text-xs text-text-secondary leading-relaxed font-normal">
                  Role permissions are workspace-wide. Custom roles with bespoke ACL rules are available on Enterprise plans.
                </p>
              </div>
            </div>

            {/* Role Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { role: 'Admin', color: 'bg-purple', desc: 'Full workspace authority, billing, team invitations, and integration settings.', icon: ShieldCheck },
                { role: 'Manager', color: 'bg-warning', desc: 'Manage lead workflows, oversee representative performance, and generate reports.', icon: Star },
                { role: 'Agent', color: 'bg-info', desc: 'Dedicated to processing assigned leads, appointments, and live chat conversations.', icon: User }
              ].map((role) => (
                <div key={role.role} className="bg-card rounded-2xl border border-border p-5 flex flex-col items-center text-center shadow-sm">
                  <div className={cn("h-10 w-10 rounded-full flex items-center justify-center mb-3 text-white shadow-xs", role.color)}>
                    <role.icon className="h-5 w-5" />
                  </div>
                  <h4 className="font-bold font-heading text-foreground mb-1 text-sm">{role.role}</h4>
                  <p className="text-xs text-text-secondary font-normal mb-3 flex-1">{role.desc}</p>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Edit Role Dialog */}
        <Dialog open={isEditModalOpen} onOpenChange={(v) => {
          setIsEditModalOpen(v)
          if (!v) setError(null)
        }}>
          <DialogContent className="sm:max-w-[425px] rounded-2xl border-border ">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold font-heading tracking-tight">Edit Member Role</DialogTitle>
              <DialogDescription className="text-xs text-text-secondary ">
                Change the workspace role and permissions for {editingMember?.name || 'this member'}.
              </DialogDescription>
            </DialogHeader>

            {error && (
              <div className="bg-destructive-bg border border-destructive-border p-3 rounded-xl flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-destructive shrink-0" />
                <p className="text-xs font-medium text-destructive ">{error}</p>
              </div>
            )}

            <div className="grid gap-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-role" className="text-xs font-semibold text-foreground ">Select Role</Label>
                <Select 
                  value={editingMember?.role} 
                  onValueChange={(v: Role) => setEditingMember(prev => prev ? {...prev, role: v} : null)}
                >
                  <SelectTrigger className="h-10 rounded-xl bg-muted border-border text-xs font-medium">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border ">
                    <SelectItem value="Admin" className="rounded-lg">
                      <div className="flex items-center gap-2 py-0.5">
                        <ShieldCheck className="h-4 w-4 text-purple" />
                        <div>
                          <p className="font-semibold text-xs">Admin</p>
                          <p className="text-[10px] text-text-tertiary">Full workspace access and billing</p>
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="Manager" className="rounded-lg">
                      <div className="flex items-center gap-2 py-0.5">
                        <Star className="h-4 w-4 text-warning" />
                        <div>
                          <p className="font-semibold text-xs">Manager</p>
                          <p className="text-[10px] text-text-tertiary">Manage leads, representatives, and reports</p>
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="Agent" className="rounded-lg">
                      <div className="flex items-center gap-2 py-0.5">
                        <User className="h-4 w-4 text-info" />
                        <div>
                          <p className="font-semibold text-xs">Agent</p>
                          <p className="text-[10px] text-text-tertiary">Process assigned leads and conversations</p>
                        </div>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="mt-4 gap-2">
              <Button variant="ghost" onClick={() => setIsEditModalOpen(false)} className="rounded-xl h-9 text-xs font-medium" disabled={isUpdating}>Cancel</Button>
              <Button onClick={handleUpdateRole} className="rounded-xl h-9 text-xs font-semibold bg-brand hover:bg-brand-hover text-white px-5 shadow-xs" disabled={isUpdating}>
                {isUpdating ? 'Saving...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </RoleGuard>
  )
}
