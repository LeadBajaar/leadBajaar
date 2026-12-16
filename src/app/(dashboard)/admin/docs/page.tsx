'use client'

import React, { useEffect, useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { BookOpen, Printer, Search } from 'lucide-react'
import { RoleGuard } from '@/components/RoleGuard'
import { PageHeader } from '@/components/page-header/PageHeader'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { DOC_FILES } from '@/lib/docs.generated'

type Doc = { path: string; title: string; group: string; content: string }

const TOP_ORDER = [
  'README.md', 'how-it-works.md', 'product-overview.md', 'getting-started.md', 'use-cases.md', 'plans-and-roles.md',
  'competitor-comparison.md', 'sales-playbook.md', 'faq-and-glossary.md',
]

function toDoc(f: { path: string; content: string }): Doc {
  const title = f.content.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? f.path
  const group = f.path.startsWith('features/') ? 'Features' : f.path.startsWith('internal/') ? 'Internal' : 'Product and sales'
  return { path: f.path, title: f.path === 'README.md' ? 'Documentation home' : title, group, content: f.content }
}

const INTERNAL_ORDER = [
  'architecture', 'backend', 'api-reference', 'database', 'workflow-engine', 'integrations', 'jobs-and-scheduler',
  'web-app', 'mobile-app-dev', 'environments', 'development', 'operations', 'platform-admin', 'security-and-known-issues',
]

function rank(d: Doc) {
  if (d.group === 'Internal') return INTERNAL_ORDER.indexOf(d.path.replace('internal/', '').replace('.md', ''))
  if (d.group === 'Product and sales') return TOP_ORDER.indexOf(d.path)
  if (d.path.endsWith('README.md')) return -1
  return 0
}

const DOCS: Doc[] = DOC_FILES.map(toDoc)
const GROUPS = ['Product and sales', 'Features', 'Internal']

/** Resolve a relative markdown link (e.g. ../plans-and-roles.md#x) against the current doc path. */
function resolveDocPath(from: string, href: string): string | null {
  if (/^[a-z]+:|^#|^\/|^mailto:/i.test(href)) return null
  const clean = href.split('#')[0]
  if (!clean.endsWith('.md')) return null
  const parts = from.split('/').slice(0, -1)
  for (const seg of clean.split('/')) {
    if (seg === '..') parts.pop()
    else if (seg !== '.') parts.push(seg)
  }
  const resolved = parts.join('/')
  return DOCS.some((d) => d.path === resolved) ? resolved : null
}

export default function DocsPage() {
  const [current, setCurrent] = useState('README.md')
  const [query, setQuery] = useState('')

  useEffect(() => {
    const fromHash = decodeURIComponent(window.location.hash.slice(1))
    if (fromHash && DOCS.some((d) => d.path === fromHash)) setCurrent(fromHash)
  }, [])

  const open = (path: string) => {
    setCurrent(path)
    window.history.replaceState(null, '', `#${encodeURIComponent(path)}`)
    window.scrollTo({ top: 0 })
  }

  const doc = DOCS.find((d) => d.path === current) ?? DOCS[0]

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase()
    return GROUPS.map((g) => ({
      group: g,
      docs: DOCS.filter((d) => d.group === g && (!q || d.title.toLowerCase().includes(q) || d.content.toLowerCase().includes(q)))
        .sort((a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title)),
    })).filter((g) => g.docs.length)
  }, [query])

  return (
    <RoleGuard allowedFeatures={['system_admin']}>
      <div className="p-6">
        <PageHeader
          title="Documentation"
          description="Product, sales and internal documentation, rendered from the /docs folder."
          icon={<BookOpen className="h-5 w-5 text-text-secondary" />}
          actions={
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="mr-2 h-4 w-4" /> Print / save as PDF
            </Button>
          }
        />
        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="print:hidden">
            <div className="relative mb-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-tertiary" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search docs" className="pl-9" />
            </div>
            <nav className="space-y-5 lg:sticky lg:top-4 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
              {grouped.map(({ group, docs }) => (
                <div key={group}>
                  <p className="mb-1.5 px-2 text-xs font-semibold uppercase tracking-wide text-text-tertiary">{group}</p>
                  <ul className="space-y-0.5">
                    {docs.map((d) => (
                      <li key={d.path}>
                        <button
                          onClick={() => open(d.path)}
                          className={cn(
                            'w-full rounded-md px-2 py-1.5 text-left text-sm transition-colors',
                            d.path === doc.path ? 'bg-muted font-medium text-foreground' : 'text-text-secondary hover:bg-muted/60 hover:text-foreground'
                          )}
                        >
                          {d.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              {!grouped.length && <p className="px-2 text-sm text-text-tertiary">No matches.</p>}
            </nav>
          </aside>

          <article className="min-w-0 rounded-xl border border-border bg-card p-6 md:p-10 print:border-0 print:p-0">
            <div className="mx-auto max-w-3xl text-[15px] leading-7 text-foreground">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  h1: (p) => <h1 className="mb-4 text-3xl font-semibold tracking-tight" {...p} />,
                  h2: (p) => <h2 className="mb-3 mt-10 border-b border-border pb-2 text-xl font-semibold tracking-tight" {...p} />,
                  h3: (p) => <h3 className="mb-2 mt-6 text-base font-semibold" {...p} />,
                  p: (p) => <p className="my-3" {...p} />,
                  ul: (p) => <ul className="my-3 list-disc space-y-1 pl-6" {...p} />,
                  ol: (p) => <ol className="my-3 list-decimal space-y-1 pl-6" {...p} />,
                  blockquote: (p) => <blockquote className="my-4 rounded-r-lg border-l-4 border-[#FE4548] bg-muted/50 px-4 py-2 text-text-secondary" {...p} />,
                  hr: () => <hr className="my-8 border-border" />,
                  code: ({ className, children, ...p }) =>
                    className ? (
                      <code className={cn('font-mono text-[13px]', className)} {...p}>{children}</code>
                    ) : (
                      <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[13px]" {...p}>{children}</code>
                    ),
                  pre: (p) => <pre className="my-4 overflow-x-auto rounded-lg bg-[#1C1830] p-4 text-[#E8EBEF] [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit" {...p} />,
                  table: (p) => <div className="my-4 overflow-x-auto rounded-lg border border-border"><table className="w-full border-collapse text-sm" {...p} /></div>,
                  thead: (p) => <thead className="bg-muted/60" {...p} />,
                  th: (p) => <th className="border-b border-border px-3 py-2 text-left font-semibold" {...p} />,
                  td: (p) => <td className="border-b border-border px-3 py-2 align-top" {...p} />,
                  a: ({ href = '', children }) => {
                    const target = resolveDocPath(doc.path, href)
                    if (target) {
                      return (
                        <a href={`#${encodeURIComponent(target)}`} onClick={(e) => { e.preventDefault(); open(target) }} className="font-medium text-[#D42A2F] underline-offset-2 hover:underline">
                          {children}
                        </a>
                      )
                    }
                    const external = /^https?:/i.test(href)
                    return (
                      <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} className="font-medium text-[#D42A2F] underline-offset-2 hover:underline">
                        {children}
                      </a>
                    )
                  },
                }}
              >
                {doc.content}
              </ReactMarkdown>
            </div>
          </article>
        </div>
      </div>
    </RoleGuard>
  )
}
