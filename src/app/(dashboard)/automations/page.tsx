'use client'

import { Suspense, useCallback, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Plus, Workflow as WorkflowIcon } from 'lucide-react'
import { toast } from 'sonner'
import GlobalAutomationsSettings from '@/components/automations/GlobalAutomationsSettings'
import { Button, PageBar, PageSurface, Panel, ScreenState, Tabs } from '@/components/ds'
import { RoleGuard } from '@/components/RoleGuard'
import { workflowsApi, type Workflow } from '@/lib/api/workflows.api'
import { Builder } from './Builder'
import { NewWorkflowDialog, WorkflowList } from './WorkflowList'

function Automations() {
  const router = useRouter()
  const id = Number(useSearchParams().get('id')) || null
  const [tab, setTab] = useState<'workflows' | 'instant'>('workflows')
  const [workflows, setWorkflows] = useState<Workflow[] | null>(null)
  const [error, setError] = useState(false)
  const [choosing, setChoosing] = useState(false)

  const load = useCallback(async () => {
    setError(false)
    try {
      setWorkflows(await workflowsApi.list())
    } catch {
      setError(true)
    }
  }, [])

  // Also reloads when coming back from the builder.
  useEffect(() => { if (!id) load() }, [id, load])

  const open = (next: number | null) => router.push(next ? `/automations?id=${next}` : '/automations')

  if (id) return <Builder key={id} id={id} onBack={() => open(null)} />

  return (
    <>
      <PageBar
        icon={WorkflowIcon}
        title="Automations"
        action={tab === 'workflows' && <Button onClick={() => setChoosing(true)}><Plus aria-hidden="true" />New workflow</Button>}
      >
        <Tabs className="border-b-0" value={tab} onChange={setTab} tabs={[{ value: 'workflows', label: 'Workflows' }, { value: 'instant', label: 'Instant messages' }]} />
      </PageBar>

      {tab === 'instant' ? (
        <Panel aria-label="Instant messages" className="p-4">
          <p className="mb-4 text-sm text-text-secondary">These switches send on their own. If a workflow does the same job, turn the switch off so the lead is not messaged twice.</p>
          <GlobalAutomationsSettings />
        </Panel>
      ) : error ? (
        <ScreenState kind="error" title="Could not load your workflows" onAction={load} />
      ) : !workflows ? (
        <ScreenState kind="loading" />
      ) : (
        <WorkflowList workflows={workflows} onOpen={open} onNew={() => setChoosing(true)} />
      )}

      <NewWorkflowDialog
        open={choosing}
        onOpenChange={setChoosing}
        onCreate={async (name, template) => {
          try {
            const created = await workflowsApi.create(name, template.build())
            setChoosing(false)
            open(created.id)
          } catch (err: any) {
            toast.error(err?.message ?? 'Could not create the workflow')
          }
        }}
      />
    </>
  )
}

export default function AutomationsPage() {
  return (
    <RoleGuard allowedTypes={['agency', 'super_admin', 'individual']} allowedFeatures={['automations']}>
      <PageSurface>
        <Suspense fallback={<ScreenState kind="loading" />}>
          <Automations />
        </Suspense>
      </PageSurface>
    </RoleGuard>
  )
}
