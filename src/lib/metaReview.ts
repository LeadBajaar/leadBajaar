/**
 * Meta features that are built but not part of the current Meta App Review: the Conversions API / pixel pages.
 * They stay hidden until NEXT_PUBLIC_META_EXTRA_FEATURES=true, which should be set together with the backend's
 * META_EXTRA_FEATURES once Meta has approved them.
 */
export const metaExtrasEnabled = process.env.NEXT_PUBLIC_META_EXTRA_FEATURES === 'true'

/** Whether a list entry that leads to one of those features should be shown. */
export const isShownInReview = (href: string): boolean => metaExtrasEnabled || !href.startsWith('/integrations/meta-capi')
