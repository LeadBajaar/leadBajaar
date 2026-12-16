function load(env: { NODE_ENV: string; NEXT_PUBLIC_API_URL?: string }) {
  const saved = { ...process.env }
  Object.assign(process.env, env)
  if (env.NEXT_PUBLIC_API_URL === undefined) delete process.env.NEXT_PUBLIC_API_URL
  let mod!: typeof import('./config')
  jest.isolateModules(() => {
    mod = require('./config')
  })
  process.env = saved
  return mod
}

describe('API address config', () => {
  it('production always uses the live API, even if an override is set', () => {
    const c = load({ NODE_ENV: 'production', NEXT_PUBLIC_API_URL: 'http://localhost:9999/api' })
    expect(c.BACKEND_ORIGIN).toBe('https://api.leadbajaar.com')
    expect(c.API_BASE_URL).toBe('https://api.leadbajaar.com/api')
  })

  it('development uses the local backend by default', () => {
    const c = load({ NODE_ENV: 'development' })
    expect(c.BACKEND_ORIGIN).toBe('http://localhost:8000')
    expect(c.API_BASE_URL).toBe('http://localhost:8000/api')
  })

  it('development honours NEXT_PUBLIC_API_URL, with or without /api or a trailing slash', () => {
    expect(load({ NODE_ENV: 'development', NEXT_PUBLIC_API_URL: 'https://staging.example.com/api/' }).API_BASE_URL)
      .toBe('https://staging.example.com/api')
    expect(load({ NODE_ENV: 'development', NEXT_PUBLIC_API_URL: 'https://staging.example.com' }).BACKEND_ORIGIN)
      .toBe('https://staging.example.com')
  })

  it('the public webhook address is always production', () => {
    expect(load({ NODE_ENV: 'development' }).PUBLIC_API_BASE_URL).toBe('https://api.leadbajaar.com/api')
  })
})
