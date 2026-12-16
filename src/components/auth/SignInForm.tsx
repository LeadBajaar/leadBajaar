'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, Loader2, Lock, Mail } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { AuthHeading } from '@/components/auth/AuthShell'
import { AuthField } from '@/components/auth/AuthField'
import { login } from '@/lib/api'

type LoginFormData = {
  email: string
  password: string
  remember?: boolean
}

export function SignInForm({ onSwitch }: { onSwitch: () => void }) {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { register, handleSubmit, formState: { errors }, setValue, setError } = useForm<LoginFormData>()

  useEffect(() => {
    // Older versions stored the password here in plain text. Remove it.
    localStorage.removeItem('rememberedCredentials')
    const savedEmail = localStorage.getItem('rememberedEmail')
    if (savedEmail) {
      setValue('email', savedEmail)
      setValue('remember', true)
    }
  }, [setValue])

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true)
    try {
      const { email, password, remember } = data
      // Only the email is remembered, never the password.
      if (remember) localStorage.setItem('rememberedEmail', email)
      else localStorage.removeItem('rememberedEmail')

      await login(email, password)
      toast.success('Welcome back!')
      // Keep the loader on while redirecting.
      router.push('/dashboard')
    } catch (error: any) {
      setIsLoading(false)
      setValue('password', '')

      if (error?.errors) {
        Object.keys(error.errors).forEach((key) => {
          const fieldMessage = Array.isArray(error.errors[key]) ? error.errors[key][0] : error.errors[key]
          setError(key as any, { type: 'server', message: fieldMessage })
        })
      } else {
        let message = error?.message || (typeof error === 'string' ? error : 'An unexpected error occurred')
        if (message.includes(':')) message = message.split(':').slice(1).join(':').trim()
        setError('root', { type: 'manual', message })
      }
    }
  }

  return (
    <>
      <AuthHeading title="Welcome back" subtitle="Sign in to pick up where you left off." />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <AuthField
          id="email"
          label="Work email"
          icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="name@company.com"
          error={errors.email?.message}
          {...register('email', { required: 'Enter your email' })}
        />

        <AuthField
          id="password"
          label="Password"
          icon={Lock}
          reveal
          autoComplete="current-password"
          placeholder="Your password"
          error={errors.password?.message}
          labelAction={
            <Link href="/forgot-password" className="text-xs font-medium text-text-secondary underline-offset-4 hover:text-foreground hover:underline">
              Forgot password?
            </Link>
          }
          {...register('password', { required: 'Enter your password' })}
        />

        <div className="flex items-center gap-2">
          <Checkbox id="remember" {...register('remember')} />
          <Label htmlFor="remember" className="cursor-pointer text-sm text-text-secondary">Remember my email</Label>
        </div>

        {errors.root && (
          <div role="alert" className="rounded-md border border-destructive-border bg-destructive-bg p-3 text-sm font-medium text-destructive">
            {errors.root.message}
          </div>
        )}

        <Button type="submit" size="lg" className="h-11 w-full gap-2 font-semibold" disabled={isLoading}>
          {isLoading ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</>
          ) : (
            <>Sign in <ArrowRight className="h-4 w-4" /></>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        New to LeadBajaar?{' '}
        <button type="button" onClick={onSwitch} className="font-semibold text-[#E5484D] underline-offset-4 hover:underline">
          Create an account
        </button>
      </p>
    </>
  )
}
