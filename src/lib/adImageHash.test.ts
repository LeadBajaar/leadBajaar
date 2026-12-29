import { adImageHash } from './adImageHash';

describe('adImageHash', () => {
  it('reads the hash from the answer the API gives today', () => {
    expect(adImageHash({ status: 'success', image: { hash: 'abc', url: 'u' } })).toBe('abc');
  });

  it('still reads the older shapes', () => {
    expect(adImageHash({ hash: 'h1' })).toBe('h1');
    expect(adImageHash({ images: { 'a.png': { hash: 'h2' } } })).toBe('h2');
  });

  it('is undefined when there is no hash', () => {
    expect(adImageHash({ status: 'success' })).toBeUndefined();
    expect(adImageHash(undefined)).toBeUndefined();
  });
});
