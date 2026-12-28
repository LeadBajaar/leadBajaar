describe('Meta features outside the App Review', () => {
  const load = (flag?: string) => {
    jest.resetModules()
    if (flag === undefined) delete process.env.NEXT_PUBLIC_META_EXTRA_FEATURES
    else process.env.NEXT_PUBLIC_META_EXTRA_FEATURES = flag
    return require('./metaReview') as typeof import('./metaReview')
  }
  afterEach(() => { delete process.env.NEXT_PUBLIC_META_EXTRA_FEATURES })

  it('hides the Conversions API pages by default', () => {
    const { metaExtrasEnabled, isShownInReview } = load()
    expect(metaExtrasEnabled).toBe(false)
    expect(isShownInReview('/integrations/meta-capi')).toBe(false)
    expect(isShownInReview('/integrations/meta-capi/anything')).toBe(false)
  })

  it('leaves every other page alone', () => {
    const { isShownInReview } = load()
    for (const href of ['/leads', '/ads/campaigns', '/ads/performance', '/integrations', '/integrations/facebook-auth', '/integrations/facebook-lead-forms']) {
      expect(isShownInReview(href)).toBe(true)
    }
  })

  it('shows them again when switched on', () => {
    const { metaExtrasEnabled, isShownInReview } = load('true')
    expect(metaExtrasEnabled).toBe(true)
    expect(isShownInReview('/integrations/meta-capi')).toBe(true)
  })

  it('does not switch on for any other value', () => {
    expect(load('1').metaExtrasEnabled).toBe(false)
    expect(load('false').metaExtrasEnabled).toBe(false)
  })
})
