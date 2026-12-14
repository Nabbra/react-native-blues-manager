import { entries, hasValue, isEmpty, isObject, tryCall } from '../src/utils';

describe('utils', () => {
  it('checks values', () => {
    expect(hasValue(0)).toBe(true);
    expect(hasValue(null)).toBe(false);
    expect(isEmpty(undefined)).toBe(true);
  });

  it('detects plain objects', () => {
    expect(isObject({})).toBe(true);
    expect(isObject([])).toBe(false);
    expect(isObject(null)).toBe(false);
  });

  it('calls only functions', () => {
    expect(tryCall((a: number) => a + 1, 1)).toBe(2);
    expect(tryCall(undefined)).toBeUndefined();
  });

  it('lists entries', () => {
    const handler = jest.fn();
    expect(entries({ a: handler })).toEqual([['a', handler]]);
  });
});
