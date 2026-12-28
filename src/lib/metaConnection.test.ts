import { loadMetaConnection, metaReconnectUrl, needsMetaReconnect } from './metaConnection'
import { integrationApi } from './api/integrations.api'

// The real client pulls in sign-in code that does not load under jest; only the shape of integrationApi matters here.
jest.mock('./api/client', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn() } }))

describe('the Facebook connection on the Integrations page', () => {
  // The page once called integrationApi.get(), which does not exist, and the error was swallowed.
  it('uses methods that integrationApi really has', () => {
    expect(typeof integrationApi.getMetaStatus).toBe('function')
    expect(typeof integrationApi.connectMeta).toBe('function')
    expect((integrationApi as unknown as Record<string, unknown>).get).toBeUndefined()
  })

  it('returns the status the server gave', async () => {
    const status = await loadMetaConnection({ getMetaStatus: async () => ({ connected: true, status: 'connected' }) })
    expect(status).toEqual({ connected: true, status: 'connected' })
  })

  it('returns null when the status cannot be read, or is not a status', async () => {
    expect(await loadMetaConnection({ getMetaStatus: async () => { throw new Error('offline') } })).toBeNull()
    expect(await loadMetaConnection({ getMetaStatus: async () => ({}) as never })).toBeNull()
  })

  it('shows the Reconnect banner only for an expired connection', () => {
    expect(needsMetaReconnect({ connected: false, status: 'expired' })).toBe(true)
    expect(needsMetaReconnect({ connected: false, status: 'disconnected' })).toBe(false)
    expect(needsMetaReconnect({ connected: false, status: 'deletion_pending' })).toBe(false)
    expect(needsMetaReconnect({ connected: true, status: 'connected' })).toBe(false)
    expect(needsMetaReconnect(null)).toBe(false)
  })

  it('gives the sign-in address, or null', async () => {
    expect(await metaReconnectUrl({ connectMeta: async () => ({ auth_url: 'https://www.facebook.com/dialog/oauth?x=1' }) })).toBe('https://www.facebook.com/dialog/oauth?x=1')
    expect(await metaReconnectUrl({ connectMeta: async () => ({}) })).toBeNull()
  })
})
