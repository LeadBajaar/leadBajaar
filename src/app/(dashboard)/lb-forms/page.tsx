'use client'

import * as React from 'react'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { toast } from 'sonner'
import {
  AlertCircle, Copy, ExternalLink, LayoutTemplate, Link as LinkIcon, MoreHorizontal, Pencil, Plus, Power, Search, Share2, Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/page-header/PageHeader'
import { DeleteConfirmationModal } from '@/components/shared/DeleteConfirmationModal'
import { useCachedList } from '@/lib/fetchCache'
import { LBForm, lbFormsApi } from '@/lib/api/lbForms.api'

const publicUrl = (form: LBForm) => `${window.location.origin}/lb-f/${form.slug}`

/** Pasted into a website. The frame grows to fit the form, so it never scrolls on its own. */
function embedCode(form: LBForm) {
  const id = `lbf-${form.slug}`
  // The script hands the page's ad click (fbclid, Meta pixel cookies) and address to the form, so a lead from an ad
  // can be matched by Meta later. It does not read anything else.
  return `<iframe id="${id}" title="${form.title.replace(/"/g, '&quot;')}" loading="lazy"
  style="width:100%;max-width:560px;min-height:480px;border:0;background:transparent"></iframe>
<script>
  (function () {
    var frame = document.getElementById('${id}');
    function cookie(n) { var m = document.cookie.match('(?:^|; )' + n + '=([^;]*)'); return m ? decodeURIComponent(m[1]) : ''; }
    var p = new URLSearchParams({
      embed: 'true',
      u: location.href.split(/[?#]/)[0],
      fbclid: new URLSearchParams(location.search).get('fbclid') || '',
      fbc: cookie('_fbc'),
      fbp: cookie('_fbp')
    });
    frame.src = '${publicUrl(form)}?' + p.toString();
    window.addEventListener('message', function (e) {
      var d = e.data;
      if (e.origin === '${window.location.origin}' && d && d.type === 'lb-form-height' && d.slug === '${form.slug}') {
        frame.style.height = d.height + 'px';
      }
    });
  })();
</script>`
}

export default function LBFormsPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const { items: forms, setItems: setForms, loading, reload } = useCachedList<LBForm>(
    'lb-forms',
    async () => {
      const list = await lbFormsApi.list()
      setError(null)
      return list
    },
    () => setError('The forms could not be loaded.'),
  )

  const [query, setQuery] = useState('')
  const [sharing, setSharing] = useState<LBForm | null>(null)
  const [deleting, setDeleting] = useState<LBForm | null>(null)

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? forms.filter(f => f.title.toLowerCase().includes(q)) : forms
  }, [forms, query])

  const toggle = async (form: LBForm) => {
    try {
      await lbFormsApi.update(form.id, { active: !form.active })
      setForms(forms.map(f => (f.id === form.id ? { ...f, active: !f.active } : f)))
      toast.success(form.active ? 'Form closed. It no longer takes answers.' : 'Form is open for answers.')
    } catch (e: any) {
      toast.error(e?.message || 'The form could not be updated.')
    }
  }

  const duplicate = async (form: LBForm) => {
    try {
      const copy = await lbFormsApi.duplicate(form.id)
      setForms([copy, ...forms])
      toast.success('Copied. The copy is closed until you open it.')
    } catch (e: any) {
      toast.error(e?.message || 'The form could not be copied.')
    }
  }

  const remove = async () => {
    if (!deleting) return
    try {
      await lbFormsApi.remove(deleting.id)
      setForms(forms.filter(f => f.id !== deleting.id))
      toast.success('Form deleted')
    } catch (e: any) {
      toast.error(e?.message || 'The form could not be deleted.')
    } finally {
      setDeleting(null)
    }
  }

  const copyText = (text: string, done: string) => {
    navigator.clipboard.writeText(text).then(() => toast.success(done), () => toast.error('Copy failed. Select the text and copy it yourself.'))
  }

  if (error && forms.length === 0) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[400px]">
        <div className="h-12 w-12 rounded-full bg-[var(--crm-red-soft)] flex items-center justify-center mb-4"><AlertCircle className="h-6 w-6 text-[var(--crm-red)]" /></div>
        <h3 className="text-lg font-medium text-foreground mb-2">Forms did not load</h3>
        <p className="text-text-secondary mb-4">{error}</p>
        <Button onClick={reload}>Try again</Button>
      </div>
    )
  }

  return (
    <div className="absolute inset-0 flex flex-col bg-[var(--crm-bg)] z-10 overflow-hidden">
      <div className="shrink-0 border-b border-border bg-card">
        <PageHeader
          title="LB Forms"
          description="Create contact forms and onboarding flows, and embed them anywhere."
          actions={
            <Link href="/lb-forms/new">
              <Button className="bg-primary hover:opacity-90 text-white gap-2 shadow-sm rounded-full h-8 text-xs px-4"><Plus className="h-3.5 w-3.5" />New form</Button>
            </Link>
          }
          className="p-6"
        />
      </div>

      <div className="flex-1 overflow-auto">
        {loading ? (
          <div className="p-6"><div className="rounded-xl border border-border bg-card divide-y divide-border">
            {[1, 2, 3, 4].map(i => <div key={i} className="px-4 py-4"><div className="h-4 w-48 rounded bg-secondary animate-pulse" /></div>)}
          </div></div>
        ) : forms.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center py-24 text-center">
            <div className="h-16 w-16 rounded-2xl bg-card flex items-center justify-center mb-6 shadow-sm border border-border"><LayoutTemplate className="h-8 w-8 text-text-tertiary" /></div>
            <h3 className="text-[15px] font-semibold text-foreground">No forms yet</h3>
            <p className="text-[13px] text-text-secondary mt-1 max-w-xs mx-auto mb-6">Create your first form to start collecting leads from your website or a shared link.</p>
            <Link href="/lb-forms/new"><Button className="bg-primary hover:opacity-90 text-white gap-2 px-6 h-9 text-xs rounded-full shadow-sm"><Plus className="h-3.5 w-3.5" />New form</Button></Link>
          </div>
        ) : (
          <div className="p-4 sm:p-6 space-y-4">
            <div className="relative max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-tertiary" />
              <Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search forms" aria-label="Search forms" className="h-9 pl-9 text-[13px] bg-card" />
            </div>

            <div className="rounded-xl border border-border bg-card overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead className="bg-muted">
                  <tr className="border-b border-border text-[12px] font-medium text-text-secondary">
                    <th className="px-4 py-2.5">Form</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Answers</th>
                    <th className="hidden md:table-cell px-4 py-2.5">Created</th>
                    <th className="w-[1%] px-4 py-2.5"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--crm-border)]">
                  {shown.map(form => (
                    <tr key={form.id} className="hover:bg-muted transition-colors">
                      <td className="px-4 py-3 min-w-[200px]">
                        <Link href={`/lb-forms/${form.id}`} className="block truncate font-medium text-[13px] text-foreground hover:text-[var(--crm-primary)] hover:underline">{form.title}</Link>
                        <span className="block truncate text-xs text-text-tertiary mt-0.5 max-w-[260px]">/lb-f/{form.slug}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="secondary" className={`h-[22px] px-2 text-xs border-0 shadow-none rounded-full ${form.active ? 'bg-[var(--crm-green-soft)] text-[var(--crm-green)]' : 'bg-secondary text-text-secondary'}`}>{form.active ? 'Open' : 'Closed'}</Badge>
                          {form.auto_create_lead && <Badge variant="secondary" className="h-[22px] px-2 text-xs border-0 shadow-none rounded-full bg-[var(--crm-primary)]/10 text-[var(--crm-primary)]">Makes leads</Badge>}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/lb-forms/${form.id}/submissions`} className="inline-flex items-center rounded-md border border-border bg-muted px-2 py-1 text-[12px] text-text-secondary hover:border-[var(--crm-primary)]/50 hover:text-[var(--crm-primary)]">
                          {form.submissions_count ?? 0} {form.submissions_count === 1 ? 'answer' : 'answers'}
                        </Link>
                      </td>
                      <td className="hidden md:table-cell px-4 py-3 text-[12px] text-text-tertiary whitespace-nowrap">{form.created_at ? format(new Date(form.created_at), 'd MMM yyyy') : '-'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button variant="outline" size="sm" className="h-8 gap-1.5 text-[12px]" onClick={() => setSharing(form)}><Share2 className="h-3.5 w-3.5" />Share</Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`More for ${form.title}`}><MoreHorizontal className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuItem onClick={() => router.push(`/lb-forms/${form.id}`)}><Pencil className="mr-2 h-3.5 w-3.5" />Edit form</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => router.push(`/lb-forms/${form.id}/submissions`)}><ExternalLink className="mr-2 h-3.5 w-3.5" />See answers</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => duplicate(form)}><Copy className="mr-2 h-3.5 w-3.5" />Make a copy</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => toggle(form)}><Power className="mr-2 h-3.5 w-3.5" />{form.active ? 'Close form' : 'Open form'}</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => setDeleting(form)} className="text-[var(--crm-red)] focus:text-[var(--crm-red)]"><Trash2 className="mr-2 h-3.5 w-3.5" />Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {shown.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-[13px] text-text-tertiary">No form matches "{query}".</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <Dialog open={!!sharing} onOpenChange={open => !open && setSharing(null)}>
        <DialogContent className="sm:max-w-xl w-full bg-card border-border p-6 sm:p-8 rounded-[24px] shadow-2xl">
          <DialogHeader className="text-left space-y-3">
            <div className="h-12 w-12 rounded-2xl bg-muted flex items-center justify-center border border-border"><Share2 className="h-5 w-5 text-[var(--crm-primary)]" /></div>
            <div>
              <DialogTitle className="text-xl font-bold text-foreground">Share this form</DialogTitle>
              <DialogDescription className="text-sm text-text-secondary mt-1.5">Send the link, or put the form on your own website.</DialogDescription>
            </div>
          </DialogHeader>

          {sharing && (
            <>
              {!sharing.active && <p role="status" className="rounded-lg border border-amber-300/60 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">This form is closed, so the link shows "not available" until you open it.</p>}
              <Tabs defaultValue="link" className="mt-2">
                <TabsList className="grid w-full grid-cols-2 mb-5">
                  <TabsTrigger value="link">Link</TabsTrigger>
                  <TabsTrigger value="embed">Embed on a website</TabsTrigger>
                </TabsList>

                <TabsContent value="link" className="space-y-4">
                  <div className="flex items-center gap-2 rounded-2xl border border-border bg-muted p-2 pl-4">
                    <LinkIcon className="h-4 w-4 shrink-0 text-text-tertiary" />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{publicUrl(sharing)}</span>
                    <Button size="sm" variant="outline" className="h-9 rounded-xl" onClick={() => copyText(publicUrl(sharing), 'Link copied')}>Copy</Button>
                  </div>
                  <Button className="w-full bg-primary hover:opacity-90 text-white rounded-2xl h-11 font-semibold" onClick={() => window.open(publicUrl(sharing), '_blank')}>
                    <ExternalLink className="mr-2 h-4 w-4" />Open the form
                  </Button>
                </TabsContent>

                <TabsContent value="embed" className="space-y-4 mt-0">
                  <pre className="max-h-56 overflow-auto whitespace-pre-wrap break-all rounded-2xl border border-border bg-muted p-4 font-mono text-xs leading-relaxed text-foreground">{embedCode(sharing)}</pre>
                  <Button className="w-full rounded-2xl h-11" variant="outline" onClick={() => copyText(embedCode(sharing), 'Embed code copied')}>Copy code</Button>
                  <p className="text-center text-xs text-text-secondary">Paste it into your page where the form should appear. The frame resizes to fit.</p>
                </TabsContent>
              </Tabs>
            </>
          )}
        </DialogContent>
      </Dialog>

      <DeleteConfirmationModal
        isOpen={!!deleting}
        onOpenChange={open => !open && setDeleting(null)}
        onConfirm={remove}
        title="Delete form"
        description="This form stops working and its link shows as not available. This cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
      />
    </div>
  )
}
