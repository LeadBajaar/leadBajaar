'use client'

import { useEffect, useRef, useState } from 'react'
import { useToast } from '@/hooks/use-toast'
import { evolutionApi } from '@/lib/api'

export type DeviceStep = 'loading' | 'input' | 'creating' | 'qr' | 'connected' | 'disconnected'

const NO_PROFILE = { phone: '', name: null as string | null, picture: null as string | null }

const profileOf = (account: any) => ({
  phone: account.whatsapp?.owner?.split('@')[0] || account.whatsapp?.ownerJid?.split('@')[0] || account.phone_number || '',
  name: account.whatsapp?.profileName || account.whatsapp?.name || null,
  picture: account.whatsapp?.profilePictureUrl || account.whatsapp?.profilePicUrl || null,
})

/** The user's linked WhatsApp number: its connection, QR code and chat setting. */
export function useDevice() {
  const { toast } = useToast()
  const [instanceName, setInstanceName] = useState('')
  const [profile, setProfile] = useState(NO_PROFILE)
  const [step, setStep] = useState<DeviceStep>('loading')
  const [qrBase64, setQrBase64] = useState<string | null>(null)
  const [qrError, setQrError] = useState<string | null>(null)
  // Can be chosen before a number is linked; it is then sent when the account is created.
  const [saveChats, setSaveChats] = useState(true)
  const [savingChats, setSavingChats] = useState(false)

  const qrPollRef = useRef<NodeJS.Timeout | null>(null)
  const statusPollRef = useRef<NodeJS.Timeout | null>(null)
  const qrErrorCountRef = useRef(0)

  const stopPolling = () => {
    if (qrPollRef.current) clearInterval(qrPollRef.current)
    if (statusPollRef.current) clearInterval(statusPollRef.current)
  }

  const startQrPolling = (instance: string) => {
    if (qrPollRef.current) clearInterval(qrPollRef.current)
    qrErrorCountRef.current = 0
    setQrError(null)

    qrPollRef.current = setInterval(async () => {
      try {
        const res = await evolutionApi.getQrCode(instance)
        if (res?.data?.qrcode) {
          setQrBase64(res.data.qrcode)
          setQrError(null)
          qrErrorCountRef.current = 0
          // Once we have the QR, we can stop polling for it
          if (qrPollRef.current) clearInterval(qrPollRef.current)
        }
      } catch (e: any) {
        qrErrorCountRef.current += 1
        console.error('QR poll error', e)

        const isNotFound = e?.response?.status === 404 || e?.response?.data?.code === 'INSTANCE_NOT_FOUND'
        if (isNotFound || qrErrorCountRef.current >= 6) {
          if (qrPollRef.current) clearInterval(qrPollRef.current)
          setQrError(
            isNotFound
              ? 'This WhatsApp instance was deleted or not found in Evolution. Please reset and create a fresh instance.'
              : 'Could not load QR code after multiple attempts. The instance may be offline or restarting.'
          )
        }
      }
    }, 3000)
  }

  const startStatusPolling = (instance: string) => {
    if (statusPollRef.current) clearInterval(statusPollRef.current)
    statusPollRef.current = setInterval(async () => {
      try {
        const res = await evolutionApi.getStatus(instance)
        const status = res?.data?.state || 'connecting'

        if (status === 'connected') {
          setStep('connected')
          stopPolling()
          toast({ title: 'Success', description: 'WhatsApp connected successfully!' })
          // Re-fetch to get profile info
          const accounts = await evolutionApi.getAccounts()
          const account = accounts?.data?.find((a: any) => a.instance_name === instance)
          if (account?.whatsapp) setProfile(profileOf(account))
        } else if (status === 'disconnected') {
          stopPolling()
          setStep('disconnected')
        }
      } catch (e: any) {
        console.error('Status poll error', e)
        if (e?.response?.status === 404) {
          stopPolling()
          setStep('disconnected')
        }
      }
    }, 4000)
  }

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const res = await evolutionApi.getAccounts()
        if (!res?.data?.length) {
          setStep('input')
          return
        }
        // Find first connected account, or just fall back to the first one
        const account = res.data.find((a: any) => a.status === 'connected' || a.status === 'open') || res.data[0]

        setInstanceName(account.instance_name)
        setSaveChats(account.settings?.save_chats ?? true)
        setProfile(profileOf(account))

        if (account.status === 'connected' || account.status === 'open') {
          setStep('connected')
        } else if (account.status === 'disconnected') {
          setStep('disconnected')
        } else {
          // Still connecting, let's resume polling
          setStep('qr')
          startQrPolling(account.instance_name)
          startStatusPolling(account.instance_name)
        }
      } catch (error) {
        console.error('Failed to fetch Evolution accounts', error)
        setStep('input')
      }
    }

    fetchAccounts()

    return () => stopPolling()
  }, [])

  const openQr = async (instance: string, failedStep: DeviceStep) => {
    try {
      await evolutionApi.connectInstance(instance)
      toast({ title: 'Instance ready', description: 'Generating QR code...' })
      setStep('qr')
      startQrPolling(instance)
      startStatusPolling(instance)
    } catch (error: any) {
      toast({ title: 'Connection Failed', description: error.message || 'Could not connect to Evolution API', variant: 'destructive' })
      setStep(failedStep)
    }
  }

  const begin = () => {
    setStep('creating')
    setQrError(null)
    setQrBase64(null)
    qrErrorCountRef.current = 0
  }

  const connect = async () => {
    begin()
    try {
      // Only "off" is sent, so an account that could not be loaded keeps its own setting.
      const res = await evolutionApi.createAccount('', saveChats ? undefined : { save_chats: false })
      const created = res?.data?.instance_name || res?.instance_name
      setInstanceName(created)
      await openQr(created, 'input')
    } catch (error: any) {
      toast({ title: 'Connection Failed', description: error.message || 'Could not connect to Evolution API', variant: 'destructive' })
      setStep('input')
    }
  }

  const reconnect = () => {
    begin()
    return openQr(instanceName, 'disconnected')
  }

  const disconnect = async () => {
    try {
      await evolutionApi.disconnectInstance(instanceName)
      setStep('disconnected')
      setQrBase64(null)
      toast({ title: 'Disconnected', description: 'WhatsApp disconnected.' })
    } catch {
      toast({ title: 'Error', description: 'Could not disconnect properly.', variant: 'destructive' })
    }
  }

  const remove = async () => {
    if (!confirm('Delete this WhatsApp account? You will be able to connect a different account.')) return
    try {
      stopPolling()
      if (instanceName) {
        await evolutionApi.deleteAccount(instanceName)
      }
      toast({ title: 'Account Deleted', description: 'You can now connect a new WhatsApp account.' })
    } catch {
      // Even if API returns error (e.g. instance was already deleted in Evolution API),
      // gracefully reset local state so the user can start over.
      toast({ title: 'Account Reset', description: 'State reset. You can now connect a new WhatsApp account.' })
    } finally {
      stopPolling()
      setInstanceName('')
      setProfile(NO_PROFILE)
      setQrBase64(null)
      setQrError(null)
      qrErrorCountRef.current = 0
      setStep('input')
    }
  }

  const changeSaveChats = async (next: boolean) => {
    setSaveChats(next)
    if (!instanceName) return
    setSavingChats(true)
    try {
      await evolutionApi.updateAccount(instanceName, { save_chats: next })
      toast({ title: next ? 'Chats will be saved' : 'Chats will not be saved' })
    } catch {
      setSaveChats(!next)
      toast({ title: 'Not changed', description: 'The setting could not be saved. Try again.', variant: 'destructive' })
    } finally {
      setSavingChats(false)
    }
  }

  return { step, profile, qrBase64, qrError, saveChats, savingChats, connect, reconnect, disconnect, remove, changeSaveChats }
}
