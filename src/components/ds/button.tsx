'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

/* data-preview="hover|focus" forces a state so the design-system page can show it. */
export const dsButton = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[preview=focus]:ring-2 data-[preview=focus]:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        main: 'border-transparent bg-primary text-primary-foreground hover:bg-primary-hover data-[preview=hover]:bg-primary-hover',
        outline: 'border-border bg-card text-foreground hover:bg-secondary data-[preview=hover]:bg-secondary',
        text: 'border-transparent text-foreground hover:bg-secondary data-[preview=hover]:bg-secondary',
        danger: 'border-[var(--crm-red)] bg-card text-destructive hover:bg-destructive-bg data-[preview=hover]:bg-destructive-bg',
        // Only inside a confirm dialog.
        dangerSolid: 'border-transparent bg-destructive text-destructive-foreground hover:opacity-90',
        whatsapp: 'border-transparent bg-whatsapp text-white hover:brightness-90 data-[preview=hover]:brightness-90',
      },
      // 44px touch targets on phones.
      size: {
        md: 'h-11 px-4 sm:h-9',
        sm: 'h-11 px-3 text-xs sm:h-8',
        icon: 'h-11 w-11 sm:h-9 sm:w-9',
      },
    },
    defaultVariants: { variant: 'main', size: 'md' },
  }
)

export interface DsButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof dsButton> {
  loading?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, DsButtonProps>(
  ({ className, variant, size, loading, disabled, children, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(dsButton({ variant, size }), className)}
      {...props}
    >
      {loading && <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}
      {children}
    </button>
  )
)
Button.displayName = 'DsButton'
