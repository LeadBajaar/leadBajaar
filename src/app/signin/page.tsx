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
import { AuthShell, AuthHeading } from '@/components/auth/AuthShell'
import { AuthField } from '@/components/auth/AuthField'
import { login } from '@/lib/api'

type LoginFormData = {
  email: string
  password: string
  remember?: boolean
}

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { register, handleSubmit, formState: { errors }, setValue, setError } = useForm<LoginFormData>()

  useEffect(() => {
    const savedCredentials = localStorage.getItem('rememberedCredentials')
    if (savedCredentials) {
      try {
        const { email, password } = JSON.parse(savedCredentials)
        setValue('email', email)
        setValue('password', password)
        setValue('remember', true)
      } catch {
        localStorage.removeItem('rememberedCredentials')
      }
    }
  }, [setValue])

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true)
    try {
      const { email, password, remember } = data
      if (remember) {
        localStorage.setItem('rememberedCredentials', JSON.stringify({ email, password }))
      } else {
        localStorage.removeItem('rememberedCredentials')
      }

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
    <AuthShell>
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
          <Label htmlFor="remember" className="cursor-pointer text-sm text-text-secondary">Stay signed in</Label>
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

      <p className="mt-8 text-center text-sm text-text-secondary">
        New to LeadBajaar?{' '}
        <Link href="/register" className="font-semibold text-foreground underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  )
}
