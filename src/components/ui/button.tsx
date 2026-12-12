import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
 "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
 "crm-gradient-brand text-white border-transparent shadow-sm hover:brightness-105",
        destructive:
 "bg-[var(--crm-red-soft)] text-[var(--crm-red)] border border-[var(--crm-red-border)] hover:opacity-90",
        outline:
 "bg-[var(--crm-surface-1)] text-[var(--crm-text-primary)] border border-[var(--crm-border)] shadow-sm hover:bg-[var(--crm-surface-2)] hover:border-[var(--crm-border-hover)]",
        secondary:
 "bg-[var(--crm-surface-3)] text-[var(--crm-text-primary)] border-[0.5px] border-[var(--crm-border-hover)] hover:bg-[var(--crm-surface-4)]",
        ghost: "bg-transparent text-[var(--crm-text-secondary)] border-transparent hover:bg-[var(--crm-surface-2)]",
        link: "text-[var(--crm-text-primary)] underline-offset-4 hover:underline border-transparent",
        // Neutral toolbar button: card surface, hairline border
        subtle:
 "bg-[var(--crm-surface-1)] text-[var(--crm-text-primary)] border border-[var(--crm-border)] shadow-sm hover:bg-[var(--crm-surface-2)] hover:border-[var(--crm-border-hover)]",
        // Solid destructive (e.g. "Renew now" on an expired plan)
        danger:
 "bg-[var(--crm-red)] text-white hover:opacity-90 border-transparent",
        // Brand CTA — coral → amber gradient (--crm-ai-from / --crm-ai-to), same as the Copilot button
        brand:
 "crm-gradient-brand text-white border-transparent shadow-sm hover:brightness-105 hover:shadow-md",
        // Light pill that sits on the dark shell (topbar / sidebar)
        shell:
 "rounded-full bg-[var(--crm-shell-pill-bg)] text-[var(--crm-shell-pill-text)] hover:opacity-90 border-transparent shadow-sm",
        // Transparent icon/text button on the dark shell
 "shell-ghost":
 "bg-transparent text-[var(--crm-shell-text)] hover:bg-[var(--crm-shell-hover)] border-transparent",
      },
      size: {
        default: "h-9 px-4 py-2",
        xs: "h-7 rounded-md px-2.5 text-[11px]",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
