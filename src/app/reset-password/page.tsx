'use client'

import { useState, useEffect, Suspense } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter, useSearchParams } from 'next/navigation'
import { AlertCircle, ArrowRight, Loader2, Lock } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { AuthShell, AuthHeading } from '@/components/auth/AuthShell'
import { AuthField } from '@/components/auth/AuthField'
import { resetPassword } from '@/lib/api'

type FormData = { password: string; password_confirmation: string }

function ResetPassword() {
  const [isLoading, setIsLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const email = searchParams.get('email')
  const { register, handleSubmit, formState: { errors }, watch } = useForm<FormData>()

  useEffect(() => {
    if (!token || !email) {
      toast.error('Invalid reset link')
      router.push('/signin')
    }
  }, [token, email, router])

  const onSubmit = async (data: FormData) => {
    if (!token || !email) return
    setIsLoading(true)
    setApiError(null)
    try {
      await resetPassword(token, email, data.password, data.password_confirmation)
      toast.success('Password updated. Sign in with your new password.')
      router.push('/signin')
    } catch (error: any) {
      setApiError(error.message || 'Failed to reset password')
    } finally {
      setIsLoading(false)
    }
  }

  if (!token || !email) return null

  return (
    <AuthShell>
      <AuthHeading title="Set a new password" subtitle={`For ${email}`} />
      {apiError && (
        <div role="alert" className="mb-4 flex items-start gap-2 rounded-md border border-destructive-border bg-destructive-bg p-3 text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="text-sm font-medium">{apiError}</p>
        </div>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <AuthField id="password" label="New password" icon={Lock} reveal autoComplete="new-password" placeholder="8+ characters"
          error={errors.password?.message}
          {...register('password', { required: 'Choose a password', minLength: { value: 8, message: 'Use at least 8 characters' } })} />
        <AuthField id="password_confirmation" label="Confirm password" icon={Lock} reveal autoComplete="new-password" placeholder="Repeat it"
          error={errors.password_confirmation?.message}
          {...register('password_confirmation', { validate: (v) => watch('password') === v || 'Passwords do not match' })} />
        <Button type="submit" size="lg" className="h-11 w-full gap-2 font-semibold" disabled={isLoading}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Update password <ArrowRight className="h-4 w-4" /></>}
        </Button>
      </form>
    </AuthShell>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
      <ResetPassword />
    </Suspense>
  )
}
