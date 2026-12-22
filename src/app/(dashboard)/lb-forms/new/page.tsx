'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { FormBuilder } from '@/components/lb-forms/FormBuilder'
import { lbFormsApi } from '@/lib/api/lbForms.api'

export default function NewLBFormPage() {
  const router = useRouter()

  return (
    <FormBuilder
      onCancel={() => router.push('/lb-forms')}
      onSave={async input => {
        const created = await lbFormsApi.create(input)
        toast.success('Form created')
        router.replace(`/lb-forms/${created.id}`)
      }}
    />
  )
}
