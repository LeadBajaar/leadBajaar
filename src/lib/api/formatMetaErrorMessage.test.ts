jest.mock('./client', () => ({ __esModule: true, default: {} }));

import { formatMetaErrorMessage } from './integrations.api';

describe('formatMetaErrorMessage', () => {
  const meta = { error: { message: 'Invalid parameter', code: 100, error_subcode: 1359188, error_user_msg: 'Update payment method' } };

  it('returns Meta\'s error from a plain axios failure', () => {
    expect(JSON.parse(formatMetaErrorMessage({ response: { data: meta } }, 'x')).error_subcode).toBe(1359188);
  });

  it('finds Meta\'s error behind the API client wrapper (the "Invalid request" case)', () => {
    const wrapped = { message: 'Invalid request', status: 400, raw: { response: { data: meta } } };
    expect(JSON.parse(formatMetaErrorMessage(wrapped, 'x')).error_subcode).toBe(1359188);
  });

  it('falls back to the message when there is no response', () => {
    expect(formatMetaErrorMessage({ message: 'Network Error' }, 'x')).toBe('Network Error');
  });
});
