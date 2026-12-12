'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { register as registerUser } from '@/lib/api'
import { toast } from 'sonner'
import {
  ArrowRight,
  Mail,
  Lock,
  User,
  Zap,
  Loader2,
  Eye,
  EyeOff,
  Phone
} from 'lucide-react'

type RegisterFormData = {
  name: string
  email: string
  phone: string
  password: string
  password_confirmation: string
}

export default function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const router = useRouter()
  const { register, handleSubmit, formState: { errors }, watch } = useForm<RegisterFormData>()

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true)
    try {
      await registerUser(data.name, data.email, data.password, data.password_confirmation, data.phone)
      toast.success("Account created successfully!")
      router.push('/dashboard')
    } catch (error) {
      console.error('Registration failed:', error)
      toast.error("Registration failed", {
        description: "An error occurred during registration. Please try again."
      })
    } finally {
      setIsLoading(false)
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
            <h2 className="text-2xl font-bold tracking-tight text-foreground ">Create an account</h2>
            <p className="text-text-secondary text-sm">
              Start your journey with <span className="text-primary font-semibold tracking-tight uppercase text-xs">LeadBajaar</span>
            </p>
          </div>
        </div>

        <Card className="border-border shadow-xl dark:shadow-none bg-card backdrop-blur-sm rounded-[24px]">
          <CardHeader className="space-y-1 pb-6 pt-8 px-8">
            <CardTitle className="text-lg font-semibold tracking-tight">Join workspace</CardTitle>
            <CardDescription className="text-xs text-text-secondary">Fill in your details to get started</CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs font-semibold text-foreground ml-0.5">Full Name</Label>
                <div className="relative group transition-all">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary group-focus-within:text-info transition-colors" />
                  <Input
                    id="name"
                    placeholder="John Doe"
                    className="h-11 pl-10 bg-muted border-border rounded-xl focus:border-info   transition-all text-sm"
                    {...register('name', { required: 'Name is required' })}
                  />
                </div>
                {errors.name && <p className="text-[10px] text-destructive font-medium ml-1">{errors.name.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-semibold text-foreground ml-0.5">Work Email</Label>
                <div className="relative group transition-all">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary group-focus-within:text-info transition-colors" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@company.com"
                    className="h-11 pl-10 bg-muted border-border rounded-xl focus:border-info   transition-all text-sm"
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /\S+@\S+\.\S+/,
                        message: "Invalid email format"
                      }
                    })}
                  />
                </div>
                {errors.email && <p className="text-[10px] text-destructive font-medium ml-1">{errors.email.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone" className="text-xs font-semibold text-foreground ml-0.5">Phone Number</Label>
                <div className="relative group transition-all">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary group-focus-within:text-info transition-colors" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+1 234 567 8900"
                    className="h-11 pl-10 bg-muted border-border rounded-xl focus:border-info   transition-all text-sm"
                    {...register('phone', {
                      required: 'Phone number is required'
                    })}
                  />
                </div>
                {errors.phone && <p className="text-[10px] text-destructive font-medium ml-1">{errors.phone.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-semibold text-foreground ml-0.5">Password</Label>
                <div className="relative group transition-all">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary group-focus-within:text-info transition-colors" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="h-11 pl-10 pr-10 bg-muted border-border rounded-xl focus:border-info   transition-all text-sm"
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 8, message: 'Minimum 8 characters' }
                    })}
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
                {errors.password && <p className="text-[10px] text-destructive font-medium ml-1">{errors.password.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password_confirmation" className="text-xs font-semibold text-foreground ml-0.5">Confirm Password</Label>
                <div className="relative group transition-all">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary group-focus-within:text-info transition-colors" />
                  <Input
                    id="password_confirmation"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="h-11 pl-10 pr-10 bg-muted border-border rounded-xl focus:border-info   transition-all text-sm"
                    {...register('password_confirmation', {
                      validate: (val: string) => {
                        if (watch('password') != val) {
                          return "Passwords do not match";
                        }
                      }
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center text-text-tertiary hover:text-text-secondary transition-colors rounded-lg"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password_confirmation && <p className="text-[10px] text-destructive font-medium ml-1">{errors.password_confirmation.message}</p>}
              </div>

              <Button
                type="submit"
                className="w-full h-11 rounded-xl bg-shell-bg dark:bg-primary hover:bg-shell-bg dark:hover:bg-brand-hover text-white font-semibold text-sm transition-all active:scale-[0.98] mt-4 flex items-center justify-center gap-2 group"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Sign up
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-text-secondary font-medium">
          Already have an account?{' '}
          <Link href="/signin" className="text-primary font-bold hover:underline">
            Sign in instead
          </Link>
        </p>

        {/* Footer info */}
        <div className="flex items-center justify-center gap-6 mt-2 opacity-50 transition-opacity hover:opacity-100">
          <span className="text-[10px] text-text-tertiary font-medium uppercase tracking-widest">Privacy Protected</span>
          <div className="h-1 w-1 bg-secondary rounded-full" />
          <span className="text-[10px] text-text-tertiary font-medium uppercase tracking-widest">Global Access</span>
        </div>
      </div>
    </div>
  )
}

