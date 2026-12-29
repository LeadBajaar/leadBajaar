import { explainMetaError } from './metaErrorExplanation';

const metaError = (error: object) => JSON.stringify(error);

describe('explainMetaError', () => {
  it('says what to do when the ad account has no payment method', () => {
    const r = explainMetaError(metaError({ message: 'Invalid parameter', code: 100, error_subcode: 1359188,
      error_user_msg: 'Update payment method' }), 'ad');
    expect(r.title).toMatch(/payment method/i);
    expect(r.action).toMatch(/Billing/);
    expect(r.description).toMatch(/nothing is running or being charged/);
  });

  it('gives the link when the Page has not accepted the lead terms', () => {
    const r = explainMetaError(metaError({ error_type: 'TOS_REQUIRED', tos_url: 'https://www.facebook.com/ads/leadgen/tos?page_id=1' }), 'adset');
    expect(r.title).toMatch(/Lead Generation Terms/);
    expect(r.action).toMatch(/accept the terms/);
    expect(r.url).toBe('https://www.facebook.com/ads/leadgen/tos?page_id=1');
    expect(r.description).toMatch(/campaign was created and is paused/);
  });

  it('asks to reconnect when the Facebook login expired', () => {
    expect(explainMetaError(metaError({ code: 190, message: 'expired' }), 'campaign').action).toMatch(/reconnect Facebook/i);
  });

  it('shows Meta\'s own wording and the codes for any other error', () => {
    const r = explainMetaError(metaError({ code: 100, error_subcode: 123, error_user_title: 'Budget too low',
      error_user_msg: 'Raise the daily budget', fbtrace_id: 'T1' }), 'adset');
    expect(r.title).toBe('Budget too low');
    expect(r.description).toContain('Raise the daily budget');
    expect(r.description).toContain('code 100');
    expect(r.refId).toBe('T1');
  });

  it('never fails on text that is not JSON', () => {
    expect(explainMetaError('Network Error', 'image').description).toContain('Network Error');
    expect(explainMetaError('', 'ad').title).toMatch(/creating the ad/);
  });
});
