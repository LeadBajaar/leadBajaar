import { Phone } from 'lucide-react'
import { dsButton, WhatsAppIcon } from '@/components/ds'
import { cn } from '@/lib/utils'
import { toTelHref, toWhatsAppPhone } from '@/lib/phone'

/** Call and WhatsApp links for a lead; nothing when there is no number. */
export function ContactButtons({ name, phone }: { name: string; phone?: string }) {
  if (!phone) return null
  return (
    <>
      <a href={toTelHref(phone)} className={cn(dsButton({ variant: 'text', size: 'icon' }), 'rounded-full bg-info-bg text-info hover:bg-info-bg hover:brightness-95')} aria-label={`Call ${name}`} title={`Call ${name}`}>
        <Phone aria-hidden="true" />
      </a>
      <a href={`https://wa.me/${toWhatsAppPhone(phone)}`} target="_blank" rel="noopener noreferrer" className={cn(dsButton({ variant: 'whatsapp', size: 'icon' }), 'rounded-full [&_svg]:size-5')} aria-label={`WhatsApp ${name}`} title={`WhatsApp ${name}`}>
        <WhatsAppIcon />
      </a>
    </>
  )
}
