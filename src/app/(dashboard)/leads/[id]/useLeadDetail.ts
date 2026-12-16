import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import {
  getLeadDetail, addLeadNote, deleteLeadNote, addLeadTask, setLeadTaskDone, deleteLeadTask,
  addLeadTag, deleteLeadTag, logLeadActivity, setLeadExpectedClose, type LeadDetail,
} from '@/lib/api'

/** Loads the lead's notes/tasks/tags/activity and exposes mutations that refresh it. */
export function useLeadDetail(leadId: number | null) {
  const [detail, setDetail] = useState<LeadDetail | null>(null)

  const refresh = useCallback(async () => {
    if (!leadId) return
    try {
      setDetail(await getLeadDetail(leadId))
    } catch (e) {
      console.error('Failed to load lead detail', e)
    }
  }, [leadId])

  useEffect(() => { refresh() }, [refresh])

  /** Runs a mutation, refreshes, and toasts on failure. */
  const run = useCallback(async (fn: () => Promise<unknown>, errorMsg: string) => {
    try {
      await fn()
      await refresh()
      return true
    } catch {
      toast.error(errorMsg)
      return false
    }
  }, [refresh])

  return {
    detail,
    refresh,
    addNote: (body: string) => run(() => addLeadNote(leadId!, body), 'Failed to add note'),
    removeNote: (id: number) => run(() => deleteLeadNote(leadId!, id), 'Failed to delete note'),
    addTask: (title: string, due?: string | null) => run(() => addLeadTask(leadId!, title, due), 'Failed to add task'),
    toggleTask: (id: number, done: boolean) => run(() => setLeadTaskDone(leadId!, id, done), 'Failed to update task'),
    removeTask: (id: number) => run(() => deleteLeadTask(leadId!, id), 'Failed to delete task'),
    addTag: (name: string) => run(() => addLeadTag(leadId!, name), 'Failed to add tag'),
    removeTag: (id: number) => run(() => deleteLeadTag(leadId!, id), 'Failed to remove tag'),
    logTouch: (type: 'call' | 'whatsapp' | 'email') => { logLeadActivity(leadId!, type).then(refresh).catch(() => {}) },
    setExpectedClose: (date: string | null) => run(() => setLeadExpectedClose(leadId!, date), 'Failed to save date'),
  }
}
