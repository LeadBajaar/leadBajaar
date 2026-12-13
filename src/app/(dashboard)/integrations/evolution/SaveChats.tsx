'use client'

import { useState } from 'react'
import { Toggle } from '@/components/ds'
import { useToast } from '@/hooks/use-toast'
import { evolutionApi } from '@/lib/api'

/** Whether chats on the connected number are kept in the inbox. Saved as soon as it is switched. */
export function SaveChats({ instanceName, initial }: { instanceName: string; initial: boolean }) {
  const { toast } = useToast()
  const [on, setOn] = useState(initial)
  const [saving, setSaving] = useState(false)

  const change = async (next: boolean) => {
    setOn(next)
    setSaving(true)
    try {
      await evolutionApi.updateAccount(instanceName, { save_chats: next })
      toast({ title: next ? 'Chats will be saved' : 'Chats will not be saved' })
    } catch {
      setOn(!next)
      toast({ title: 'Not changed', description: 'The setting could not be saved. Try again.', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-1 rounded-lg border border-border p-4">
      <Toggle label="Save chats to the inbox" checked={on} disabled={saving} onCheckedChange={change} />
      <p className="text-sm text-text-secondary">
        {on
          ? 'Messages on this number are saved and shown in the Evolution Inbox. A new number becomes a lead.'
          : 'New messages are not saved, unknown numbers do not become leads, the chatbot does not reply and "No reply" workflows skip this number. Old chats stay in the inbox. A reply from an existing lead still reaches your workflows.'}
      </p>
    </div>
  )
}
