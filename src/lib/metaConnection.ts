/**
 * The Facebook connection as the Integrations page needs it. Kept apart from the page so it can be tested with a fake api.
 */
export interface MetaConnectionStatus {
  connected: boolean
  needs_reconnect?: boolean
  /** connected, disconnected (never connected, or the person disconnected), expired (the token ran out), deletion_pending */
  status?: string
}

export interface MetaConnectionApi {
  getMetaStatus: () => Promise<MetaConnectionStatus>
  connectMeta: () => Promise<{ auth_url?: string }>
}

/** The status, or null when it could not be read (the page then simply shows no banner). */
export async function loadMetaConnection(api: Pick<MetaConnectionApi, 'getMetaStatus'>): Promise<MetaConnectionStatus | null> {
  try {
    const res = await api.getMetaStatus()
    return res && typeof res.connected === 'boolean' ? res : null
  } catch {
    return null
  }
}

/** The Reconnect banner is for a connection that ran out, not for someone who never connected. */
export function needsMetaReconnect(status: MetaConnectionStatus | null): boolean {
  return status?.connected === false && status.status === 'expired'
}

/** The Facebook sign-in address to send the person to, or null when the server gave none. */
export async function metaReconnectUrl(api: Pick<MetaConnectionApi, 'connectMeta'>): Promise<string | null> {
  const res = await api.connectMeta()
  return res?.auth_url || null
}
