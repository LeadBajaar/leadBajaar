'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import Link from 'next/link'
import { login } from '@/lib/api'
import { toast } from 'sonner'
import { cn } from "@/lib/utils"
import {
  ArrowRight,
  Mail,
  Lock,
  Zap,
  Loader2,
  Eye,
  EyeOff
} from 'lucide-react'

type LoginFormData = {
  email: string
  password: string
  remember?: boolean
}

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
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
      } catch (e) {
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
      toast.success("Welcome back!")
      // We don't set setIsLoading(false) here so the loader stays while redirecting
      router.push('/dashboard')
    } catch (error: any) {
      setIsLoading(false)
      setValue('password', '')
      
      if (error?.errors) {
        Object.keys(error.errors).forEach((key) => {
          // React Hook Form expects just the message string
          const fieldMessage = Array.isArray(error.errors[key]) ? error.errors[key][0] : error.errors[key]
          setError(key as any, { type: 'server', message: fieldMessage })
        })
      } else {
        // Clean up the message if it starts with a field name (e.g. "email: The provided credentials are incorrect.")
        let message = error?.message || (typeof error === 'string' ? error : 'An unexpected error occurred')
        if (message.includes(':')) {
          message = message.split(':').slice(1).join(':').trim()
        }
        setError('root', { type: 'manual', message })
      }
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-muted p-6 antialiased">
      {/* ── Background Detail ── */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-15%] left-[-10%] w-[50%] h-[50%] bg-brand-soft blur-[120px] rounded-full" />
        <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] bg-purple-bg blur-[120px] rounded-full" />
      </div>

      <div className="w-full max-w-[420px] relative z-10 flex flex-col gap-8">
        {/* Branding */}
        <div className="flex flex-col items-center text-center gap-3">
          <div className="h-12 w-12 bg-card border border-border rounded-2xl flex items-center justify-center shadow-sm">
            <Zap className="h-6 w-6 text-primary fill-info/10" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-foreground ">Welcome back</h2>
            <p className="text-text-secondary text-sm">
              Manage your sales pipeline with <span className="text-primary font-semibold tracking-tight uppercase text-xs">LeadBajaar</span>
            </p>
          </div>
        </div>

        <Card className="border-border shadow-xl dark:shadow-none bg-card backdrop-blur-sm rounded-[24px]">
          <CardHeader className="space-y-1 pb-6 pt-8 px-8">
            <CardTitle className="text-lg font-semibold tracking-tight">Sign in</CardTitle>
            <CardDescription className="text-xs text-text-secondary">Enter your workspace credentials</CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-semibold text-foreground ml-0.5">Work Email</Label>
                <div className="relative group transition-all">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary group-focus-within:text-info transition-colors" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@company.com"
                    className="h-11 pl-10 bg-muted border-border rounded-xl focus:border-info   transition-all text-sm"
                    {...register('email', { required: 'Email is required' })}
                  />
                </div>
                {errors.email && <p className="text-[11px] text-destructive font-medium mt-1 ml-1">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between px-0.5">
                  <Label htmlFor="password" className="text-xs font-semibold text-foreground ">Password</Label>
                  <Link href="/forgot-password" className="text-[11px] font-medium text-primary hover:underline">Forgot password?</Link>
                </div>
                <div className="relative group transition-all">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary group-focus-within:text-info transition-colors" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="h-11 pl-10 pr-10 bg-muted border-border rounded-xl focus:border-info   transition-all text-sm"
                    {...register('password', { required: 'Password is required' })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center text-text-tertiary hover:text-text-secondary transition-colors rounded-lg"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && <p className="text-[11px] text-destructive font-medium mt-1 ml-1">{errors.password.message}</p>}
              </div>

              <div className="flex items-center space-x-2 py-1">
                <Checkbox
                  id="remember"
                  className="rounded border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                  {...register('remember')}
                />
                <Label htmlFor="remember" className="text-xs text-text-secondary font-medium cursor-pointer">Stay signed in</Label>
              </div>

              {errors.root && (
                <div className="p-3 bg-destructive-bg border border-destructive-border rounded-xl text-[11px] text-destructive font-medium">
                  {errors.root.message}
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-11 rounded-xl bg-shell-bg dark:bg-primary hover:bg-shell-bg dark:hover:bg-brand-hover text-white font-semibold text-sm transition-all active:scale-[0.98] mt-2 flex items-center justify-center gap-2 group"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Signing in...</span>
                  </div>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-text-secondary font-medium">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-primary font-bold hover:underline">
            Create an account
          </Link>
        </p>

        {/* Footer info */}
        <div className="flex items-center justify-center gap-6 mt-4">
          <span className="text-[10px] text-text-tertiary font-medium uppercase tracking-widest">Secure Login</span>
          <div className="h-1 w-1 bg-secondary rounded-full" />
          <span className="text-[10px] text-text-tertiary font-medium uppercase tracking-widest">Encrypted Data</span>
        </div>
      </div>
    </div>
  )
}
