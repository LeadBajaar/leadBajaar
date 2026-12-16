'use client'

import { useRouter } from 'next/navigation'
import { AlertCircle, ChevronLeft, Loader2, Phone, QrCode } from 'lucide-react'
import { Avatar, Badge, Button, PageBar, PageSurface, Panel } from '@/components/ds'
import { SaveChats } from './SaveChats'
import { AiControls } from './AiControls'
import { type DeviceStep, useDevice } from './useDevice'

const STATUS: Partial<Record<DeviceStep, { label: string; tone: 'neutral' | 'success' | 'warning' | 'danger' }>> = {
  input: { label: 'Not connected', tone: 'neutral' },
  qr: { label: 'Waiting for scan', tone: 'warning' },
  connected: { label: 'Connected', tone: 'success' },
  disconnected: { label: 'Offline', tone: 'danger' },
}

const LINK_STEPS = [
  'Press "Generate QR code".',
  'On your phone, open WhatsApp, then Linked devices, then Link a device.',
  'Scan the code shown here.',
]

/** `from` leaves out the steps already done. */
function LinkSteps({ from = 0 }: { from?: number }) {
  return (
    <ol className="space-y-3">
      {LINK_STEPS.slice(from).map((text, i) => (
        <li key={text} className="flex items-start gap-3 text-sm text-foreground">
          <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold">{i + 1}</span>
          <span className="pt-0.5">{text}</span>
        </li>
      ))}
    </ol>
  )
}

function Busy({ text }: { text: string }) {
  return (
    <p role="status" className="flex items-center gap-2 p-4 text-sm text-text-secondary">
      <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />{text}
    </p>
  )
}

export default function EvolutionIntegrationPage() {
  const router = useRouter()
  const device = useDevice()
  const { step, profile, qrBase64, qrError } = device
  const status = STATUS[step]

  return (
    <PageSurface>
      <PageBar
        icon={Phone}
        title="Evolution WhatsApp"
        action={<Button variant="text" size="sm" onClick={() => router.push('/integrations')}><ChevronLeft aria-hidden="true" />Integrations</Button>}
      />

      <div className="grid items-start gap-3 lg:grid-cols-[3fr_2fr]">
        <Panel>
          <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
            <h2 className="text-base font-semibold text-foreground">Your number</h2>
            {status && <Badge tone={status.tone}>{status.label}</Badge>}
          </header>

          {step === 'loading' && <Busy text="Checking connection..." />}
          {step === 'creating' && <Busy text="Starting the connection..." />}

          {step === 'input' && (
            <div className="flex flex-col items-start gap-4 p-4">
              <p className="text-sm text-text-secondary">Link your own WhatsApp number to chat with leads from here.</p>
              <LinkSteps />
              <Button onClick={device.connect}><QrCode aria-hidden="true" />Generate QR code</Button>
            </div>
          )}

          {step === 'qr' && (
            <div className="flex flex-col items-start gap-4 p-4">
              {qrError ? (
                <>
                  <p role="alert" className="flex items-start gap-2 text-sm text-destructive">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{qrError}
                  </p>
                  <Button onClick={device.reconnect}>Try again</Button>
                </>
              ) : (
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="flex h-56 w-56 shrink-0 items-center justify-center self-center rounded-xl border border-border bg-card p-2 sm:self-start">
                    {qrBase64
                      ? <img src={qrBase64} alt="WhatsApp QR code" className="h-full w-full" />
                      : <Busy text="Generating code..." />}
                  </div>
                  <LinkSteps from={1} />
                </div>
              )}
              <Button variant="danger" onClick={device.remove}>Delete and reset</Button>
            </div>
          )}

          {(step === 'connected' || step === 'disconnected') && (
            <div className="flex flex-wrap items-center gap-3 p-4">
              <Avatar name={profile.name || 'WhatsApp'} src={profile.picture ?? undefined} className="h-12 w-12" />
              <div className="min-w-0 flex-1 basis-40">
                <p className="truncate text-base font-semibold text-foreground">{profile.name || 'WhatsApp'}</p>
                <p className="text-sm text-text-secondary">{profile.phone ? `+${profile.phone}` : 'Number not known yet'}</p>
              </div>
              {step === 'connected' ? (
                <Button variant="danger" onClick={device.disconnect}>Disconnect</Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="danger" onClick={device.remove}>Delete account</Button>
                  <Button onClick={device.reconnect}>Reconnect</Button>
                </div>
              )}
            </div>
          )}
        </Panel>

        {step !== 'loading' && <SaveChats on={device.saveChats} saving={device.savingChats} onChange={device.changeSaveChats} />}
      </div>

      {(step === 'connected' || step === 'disconnected') && <AiControls />}
    </PageSurface>
  )
}
