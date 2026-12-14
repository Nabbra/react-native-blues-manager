jest.mock('react-native', () => require('../test-support/fake-react-native').fakeReactNative(null));

describe('missing native module', () => {
  it('fails loudly at import', () => {
    expect(() => require('../src/module')).toThrow('RNBlues native module not found');
  });
});
