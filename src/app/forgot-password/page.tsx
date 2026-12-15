'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Loader2, Mail } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { AuthShell, AuthHeading } from '@/components/auth/AuthShell'
import { AuthField } from '@/components/auth/AuthField'
import { forgotPassword } from '@/lib/api'

type ForgotPasswordFormData = { email: string }

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [apiError, setApiError] = useState<string | null>(null)
  const router = useRouter()
  const { register, handleSubmit, formState: { errors } } = useForm<ForgotPasswordFormData>()

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsLoading(true)
    setApiError(null)
    try {
      await forgotPassword(data.email)
      setSentTo(data.email)
      toast.success('Reset link sent')
    } catch (error: any) {
      setApiError(error.message || 'Failed to send reset link')
    } finally {
      setIsLoading(false)
    }
  }

  if (sentTo) {
    return (
      <AuthShell>
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-success-bg text-success">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <AuthHeading title="Check your email" subtitle={`We sent a password reset link to ${sentTo}.`} />
        <Button size="lg" className="h-11 w-full font-semibold" onClick={() => router.push('/signin')}>
          Back to sign in
        </Button>
        <button type="button" onClick={() => setSentTo(null)} className="mt-4 w-full text-center text-sm text-text-secondary underline-offset-4 hover:text-foreground hover:underline">
          Use a different email
        </button>
      </AuthShell>
    )
  }

  return (
    <AuthShell>
      <Link href="/signin" className="mb-6 inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-foreground">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to sign in
      </Link>
      <AuthHeading title="Forgot your password?" subtitle="Enter your email and we'll send you a link to reset it." />

      {apiError && (
        <div role="alert" className="mb-4 flex items-start gap-2 rounded-md border border-destructive-border bg-destructive-bg p-3 text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="text-sm font-medium">{apiError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <AuthField id="email" label="Email" icon={Mail} type="email" autoComplete="email" placeholder="name@company.com"
          error={errors.email?.message}
          {...register('email', {
            required: 'Enter your email',
            pattern: { value: /\S+@\S+\.\S+/, message: 'Enter a valid email' },
          })} />
        <Button type="submit" size="lg" className="h-11 w-full gap-2 font-semibold" disabled={isLoading}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Send reset link <ArrowRight className="h-4 w-4" /></>}
        </Button>
      </form>
    </AuthShell>
  )
}
