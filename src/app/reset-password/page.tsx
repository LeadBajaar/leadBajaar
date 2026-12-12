'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { resetPassword } from '@/lib/api'
import { toast } from 'sonner'
import { ArrowRight, Lock, Zap, Loader2, Eye, EyeOff, AlertCircle } from 'lucide-react'

type ResetPasswordFormData = {
  password: string
  password_confirmation: string
}

export default function ResetPasswordPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const email = searchParams.get('email')

  const { register, handleSubmit, formState: { errors }, watch } = useForm<ResetPasswordFormData>()

  useEffect(() => {
    if (!token || !email) {
      toast.error("Invalid reset link")
      router.push('/signin')
    }
  }, [token, email, router])

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!token || !email) return

    setIsLoading(true)
    setApiError(null)
    try {
      await resetPassword(token, email, data.password, data.password_confirmation)
      toast.success("Password reset successfully!")
      router.push('/signin')
    } catch (error: any) {
      console.error('Failed to reset password:', error.message)
      setApiError(error.message || "Failed to reset password")
    } finally {
      setIsLoading(false)
    }
  }

  if (!token || !email) return null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-muted p-6 antialiased">
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-15%] left-[-10%] w-[50%] h-[50%] bg-brand-soft blur-[120px] rounded-full" />
        <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] bg-purple-bg blur-[120px] rounded-full" />
      </div>

      <div className="w-full max-w-[420px] relative z-10 flex flex-col gap-8">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="h-12 w-12 bg-card border border-border rounded-2xl flex items-center justify-center shadow-sm">
            <Zap className="h-6 w-6 text-primary fill-info/10" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-foreground ">Create New Password</h2>
            <p className="text-text-secondary text-sm">
              <span className="text-primary font-semibold tracking-tight uppercase text-xs">LeadBajaar</span>
            </p>
          </div>
        </div>

        <Card className="border-border shadow-xl dark:shadow-none bg-card backdrop-blur-sm rounded-[24px]">
          <CardHeader className="space-y-1 pb-6 pt-8 px-8 text-center">
            <CardTitle className="text-lg font-semibold tracking-tight">Set a secure password</CardTitle>
            <CardDescription className="text-xs text-text-secondary">
              Please enter your new password below.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            {apiError && (
              <div className="mb-4 flex items-start gap-2 rounded-lg bg-destructive-bg p-3 text-destructive border border-destructive-border ">
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <p className="text-xs font-medium">{apiError}</p>
              </div>
            )}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-semibold text-foreground ml-0.5">New Password</Label>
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
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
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
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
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
                    Reset Password
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
