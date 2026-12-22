'use client'

import * as React from 'react'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { FormBuilder } from '@/components/lb-forms/FormBuilder'
import { LBForm, lbFormsApi } from '@/lib/api/lbForms.api'

export default function EditLBFormPage() {
  const id = useParams().id as string
  const [form, setForm] = useState<LBForm | null>(null)
  const [failed, setFailed] = useState(false)

  const load = () => {
    setFailed(false)
    lbFormsApi.get(id).then(setForm).catch(() => setFailed(true))
  }
  useEffect(load, [id])

  if (failed) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center">
        <p className="text-[14px] text-foreground">This form could not be loaded.</p>
        <Button variant="outline" onClick={load}>Try again</Button>
      </div>
    )
  }

  if (!form) {
    return <div className="flex min-h-[400px] flex-1 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[var(--crm-primary)]" /></div>
  }

  return (
    <FormBuilder
      form={form}
      onSave={async input => {
        await lbFormsApi.update(id, input)
        toast.success('Form saved')
      }}
    />
  )
}
