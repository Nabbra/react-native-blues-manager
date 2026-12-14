import { fakeRNBlues } from '../test-support/fake-react-native';

jest.mock('react-native', () => require('../test-support/fake-react-native').fakeReactNative());

import { createNativeDevice, fromNative, fromNativeArray } from '../src/native-device';

const props = { id: '1', name: 'Buds', address: 'AA:BB', bonded: true };

describe('native device', () => {
  it('fills a missing extra with an empty object', () => {
    expect(fromNative(props).extra).toEqual({});
    expect(fromNativeArray([props, props])).toHaveLength(2);
  });

  it('asks the native side for its own connection state', async () => {
    await createNativeDevice(props).isConnected();
    expect(fakeRNBlues.getConnectionState).toHaveBeenCalledWith('AA:BB');
  });

  it('connects and disconnects through the native module', async () => {
    const device = createNativeDevice(props);
    const connected = await device.connect();
    expect(fakeRNBlues.connectA2dp).toHaveBeenCalledWith('AA:BB');
    expect(connected.address).toBe('AA:BB');
    await device.disconnect();
    expect(fakeRNBlues.disconnectA2dp).toHaveBeenCalledWith(false);
  });
});
