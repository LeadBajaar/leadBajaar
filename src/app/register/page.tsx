'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, Loader2, Lock, Mail, Phone, User } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { AuthShell, AuthHeading } from '@/components/auth/AuthShell'
import { AuthField } from '@/components/auth/AuthField'
import { login, register as registerUser } from '@/lib/api'

type RegisterFormData = {
  name: string
  email: string
  phone: string
  password: string
  password_confirmation: string
}

export default function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { register, handleSubmit, formState: { errors }, watch, setError } = useForm<RegisterFormData>()

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true)
    try {
      await registerUser(data.name, data.email, data.password, data.password_confirmation, data.phone)
    } catch (error: any) {
      setIsLoading(false)
      const fieldErrors = error?.response?.data?.errors
      if (fieldErrors) {
        Object.keys(fieldErrors).forEach((key) => {
          setError(key as any, { type: 'server', message: fieldErrors[key][0] })
        })
      } else {
        toast.error('Could not create your account', {
          description: error?.response?.data?.message || 'Please try again.',
        })
      }
      return
    }

    // The register endpoint returns no token, so sign in to start a real session.
    try {
      await login(data.email, data.password)
      toast.success('Account created')
      router.push('/onboarding')
    } catch {
      toast.success('Account created', { description: 'Sign in to continue.' })
      router.push('/signin')
    }
  }

  return (
    <AuthShell tab="signup">
      <AuthHeading title="Create your account" subtitle="Set up your workspace in a minute. No card needed." />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <AuthField id="name" label="Full name" icon={User} autoComplete="name" placeholder="Your name"
          error={errors.name?.message}
          {...register('name', { required: 'Enter your name' })} />

        <AuthField id="email" label="Work email" icon={Mail} type="email" autoComplete="email" placeholder="name@company.com"
          error={errors.email?.message}
          {...register('email', {
            required: 'Enter your email',
            pattern: { value: /\S+@\S+\.\S+/, message: 'Enter a valid email' },
          })} />

        <AuthField id="phone" label="Phone number" icon={Phone} type="tel" autoComplete="tel" placeholder="+91 98765 43210"
          error={errors.phone?.message}
          {...register('phone', { required: 'Enter your phone number' })} />

        <div className="grid gap-4 sm:grid-cols-2">
          <AuthField id="password" label="Password" icon={Lock} reveal autoComplete="new-password" placeholder="8+ characters"
            error={errors.password?.message}
            {...register('password', {
              required: 'Choose a password',
              minLength: { value: 8, message: 'Use at least 8 characters' },
            })} />
          <AuthField id="password_confirmation" label="Confirm password" icon={Lock} reveal autoComplete="new-password" placeholder="Repeat it"
            error={errors.password_confirmation?.message}
            {...register('password_confirmation', {
              validate: (val) => watch('password') === val || 'Passwords do not match',
            })} />
        </div>

        <Button type="submit" size="lg" className="mt-2 h-11 w-full gap-2 font-semibold" disabled={isLoading}>
          {isLoading ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Creating account…</>
          ) : (
            <>Create account <ArrowRight className="h-4 w-4" /></>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        Already have an account?{' '}
        <Link href="/signin" className="font-semibold text-[#E5484D] underline-offset-4 hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  )
}
