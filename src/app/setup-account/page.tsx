'use client'

import { useState, Suspense } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowRight, CheckCircle2, Loader2, Lock, User } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { AuthShell, AuthHeading } from '@/components/auth/AuthShell'
import { AuthField } from '@/components/auth/AuthField'
import { teamApi } from '@/lib/api'
import { setSession } from '@/lib/auth'

type SetupFormData = { fullName: string; password: string; confirmPassword: string }

function SetupAccount() {
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const companyName = searchParams.get('company') || 'LeadBajaar'
  const invitedEmail = searchParams.get('email') || 'your account'
  const { register, handleSubmit, formState: { errors }, watch } = useForm<SetupFormData>()

  const onSubmit = async (data: SetupFormData) => {
    if (!token) {
      toast.error('Invalid or missing invitation token')
      return
    }
    setIsLoading(true)
    try {
      const response = await teamApi.setupAccount({
        token,
        name: data.fullName,
        password: data.password,
        password_confirmation: data.confirmPassword,
      })
      setSession(response.token)
      setIsSuccess(true)
      setTimeout(() => router.push('/dashboard'), 2500)
    } catch (error: any) {
      toast.error(error.message || 'An error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  if (isSuccess) {
    return (
      <AuthShell>
        <div className="animate-in fade-in zoom-in-95 duration-500 motion-reduce:animate-none">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-success-bg text-success">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <AuthHeading title="You're in" subtitle={`Welcome to the team at ${companyName}.`} />
          <p className="flex items-center gap-2 text-sm text-text-secondary"><Loader2 className="h-4 w-4 animate-spin" /> Opening your workspace…</p>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell>
      <AuthHeading title={`Join ${companyName}`} subtitle={`You were invited as ${invitedEmail}. Set your name and password to continue.`} />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <AuthField id="fullName" label="Full name" icon={User} autoComplete="name" placeholder="Your name"
          error={errors.fullName?.message}
          {...register('fullName', { required: 'Enter your name' })} />
        <AuthField id="password" label="Password" icon={Lock} reveal autoComplete="new-password" placeholder="8+ characters"
          error={errors.password?.message}
          {...register('password', { required: 'Choose a password', minLength: { value: 8, message: 'Use at least 8 characters' } })} />
        <AuthField id="confirmPassword" label="Confirm password" icon={Lock} reveal autoComplete="new-password" placeholder="Repeat it"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', { required: 'Confirm your password', validate: (v) => v === watch('password') || 'Passwords do not match' })} />
        <Button type="submit" size="lg" className="h-11 w-full gap-2 font-semibold" disabled={isLoading}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Activate account <ArrowRight className="h-4 w-4" /></>}
        </Button>
      </form>
      <p className="mt-6 text-center text-xs text-text-tertiary">By continuing you agree to LeadBajaar&apos;s Terms of Service and Privacy Policy.</p>
    </AuthShell>
  )
}

export default function SetupAccountPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
      <SetupAccount />
    </Suspense>
  )
}
