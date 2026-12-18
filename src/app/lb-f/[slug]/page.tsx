'use client'

import * as React from 'react'
import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { FormView } from '@/components/lb-forms/FormView'
import { PublicForm, publicFormsApi } from '@/lib/api/lbForms.api'
import { accentOf, pageStyle } from '@/components/lb-forms/formStyle'

export default function PublicFormPage() {
  const slug = useParams().slug as string
  const embed = useSearchParams().get('embed') === 'true'

  const [form, setForm] = useState<PublicForm | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    publicFormsApi.get(slug)
      .then(data => { setForm(data); document.title = data.title })
      .catch(err => setError(err.message))
  }, [slug])

  const page = embed ? 'bg-transparent' : 'bg-[var(--crm-bg)]'

  if (!form && !error) {
    return <div className={`min-h-screen flex items-center justify-center ${page}`}><Loader2 className="h-7 w-7 animate-spin text-text-secondary" /></div>
  }

  if (!form) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${page}`}>
        <div className="w-full max-w-[400px] rounded-2xl border border-border bg-card px-6 py-10 text-center shadow-sm">
          <h2 className="text-[15px] font-semibold text-foreground mb-1">This form is not available</h2>
          <p className="text-[13px] text-text-secondary">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen flex flex-col items-center px-4 sm:px-6 ${embed ? 'py-2 bg-transparent' : 'py-10 sm:py-14'}`} style={embed ? undefined : pageStyle(accentOf(form.theme_color))}>
      <FormView form={form} slug={slug} embed={embed} />
    </div>
  )
}
