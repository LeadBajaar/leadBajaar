import type { CSSProperties } from 'react'

/**
 * How a form looks. The public page, the preview and the builder canvas all draw from here,
 * so what the owner edits is what a visitor sees.
 */

export const DEFAULT_ACCENT = '#E5484D'

/** The colour a form was saved with, or the brand colour for forms that never picked one. */
export const accentOf = (color?: string | null) => (color && color !== '#000000' ? color : DEFAULT_ACCENT)

/** Lets the focus state and selected choices follow the form's colour. The app draws one focus state for every field, from --crm-focus-ring. */
export const accentVars = (color: string) => ({ '--accent': color, '--crm-focus-ring': color }) as CSSProperties

export const CARD =
  'relative mx-auto w-full max-w-[520px] overflow-hidden rounded-3xl border border-black/[0.06] bg-card shadow-[0_1px_2px_rgba(16,24,40,0.04),0_28px_64px_-18px_rgba(16,24,40,0.18)]'

export const PAD_X = 'px-6 sm:px-10'

export const TITLE = 'text-[26px] font-semibold leading-tight tracking-tight text-foreground'
export const DESCRIPTION = 'mt-2.5 text-[14.5px] leading-relaxed text-text-secondary whitespace-pre-wrap'
export const LABEL = 'text-[13px] font-semibold text-foreground'
export const HELP = 'text-xs text-text-tertiary'

export const CONTROL =
  'rounded-xl border border-border bg-card text-[14px] text-foreground shadow-[0_1px_0_rgba(16,24,40,0.02)] placeholder:text-text-tertiary transition'
export const CONTROL_H = 'h-12 px-4'

export const OPTION = 'flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-[14px] text-foreground transition'
export const OPTION_ON = 'border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_7%,transparent)]'
export const OPTION_OFF = 'border-border bg-card hover:border-[color-mix(in_srgb,var(--accent)_45%,#d4d4d8)]'

/** The soft wash at the top of the card. */
export const headerWash = (color: string): CSSProperties => ({ background: `linear-gradient(180deg, ${color}14 0%, transparent 100%)` })

export const buttonStyle = (color: string): CSSProperties => ({
  background: `linear-gradient(180deg, ${color}, color-mix(in srgb, ${color} 86%, black))`,
  boxShadow: `0 12px 24px -12px ${color}`,
})
export const BUTTON =
  'flex h-12 w-full items-center justify-center rounded-full text-[15px] font-semibold text-white transition hover:-translate-y-px hover:brightness-105 active:translate-y-0 disabled:pointer-events-none disabled:opacity-60'

/** The page behind a form: a quiet glow of its colour. */
export const pageStyle = (color: string): CSSProperties => ({
  background: `radial-gradient(ellipse 70% 45% at 50% -8%, ${color}1f, transparent), var(--crm-bg)`,
})
