import { fakeRNBlues } from '../test-support/fake-react-native';

jest.mock('react-native', () => require('../test-support/fake-react-native').fakeReactNative());

import {
  close,
  connect,
  disconnect,
  enableBluetooth,
  getConnectedDevice,
  getPairedDeviceList,
  isConnected,
  startScan,
} from '../src/module';

const buds = { id: '1', address: 'AA:BB', name: 'Buds', bonded: true };

beforeEach(() => jest.clearAllMocks());

describe('enableBluetooth', () => {
  it('resolves when the user enables bluetooth', async () => {
    await expect(enableBluetooth()).resolves.toBe(true);
  });

  it('throws when the user refuses', async () => {
    fakeRNBlues.requestBluetoothEnabled.mockResolvedValueOnce(false);
    await expect(enableBluetooth()).rejects.toThrow('failed to enable bluetooth');
  });

  it('calls back when bluetooth is already enabled', async () => {
    fakeRNBlues.requestBluetoothEnabled.mockRejectedValueOnce(
      new Error('Bluetooth already enabled')
    );
    const onAlreadyEnabled = jest.fn();
    await expect(enableBluetooth(onAlreadyEnabled)).resolves.toBe(true);
    expect(onAlreadyEnabled).toHaveBeenCalled();
  });

  it('rethrows other native errors', async () => {
    fakeRNBlues.requestBluetoothEnabled.mockRejectedValueOnce(new Error('no adapter'));
    await expect(enableBluetooth()).rejects.toThrow('no adapter');
  });
});

describe('connected headset', () => {
  it('returns undefined when nothing is connected', async () => {
    await expect(getConnectedDevice()).resolves.toBeUndefined();
    await expect(isConnected()).resolves.toBe(false);
  });

  it('maps the connected A2DP device', async () => {
    fakeRNBlues.getConnectedA2dpDevice.mockResolvedValue(buds as never);
    const device = await getConnectedDevice();
    expect(device).toMatchObject({ ...buds, extra: {} });
    await expect(isConnected()).resolves.toBe(true);
  });

  it('maps every paired device', async () => {
    fakeRNBlues.deviceList.mockResolvedValueOnce([buds, { ...buds, id: '2' }] as never);
    const list = await getPairedDeviceList();
    expect(list.map((d) => d.id)).toEqual(['1', '2']);
  });
});

describe('scan and connection commands', () => {
  it('stops any running scan before starting', async () => {
    await startScan();
    const stopOrder = fakeRNBlues.stopScan.mock.invocationCallOrder[0];
    const startOrder = fakeRNBlues.startScan.mock.invocationCallOrder[0];
    expect(stopOrder).toBeLessThan(startOrder);
  });

  it('connects by address and maps the result', async () => {
    const device = await connect('AA:BB');
    expect(fakeRNBlues.connectA2dp).toHaveBeenCalledWith('AA:BB');
    expect(device.address).toBe('AA:BB');
  });

  it('disconnects keeping the bond by default', async () => {
    await disconnect();
    expect(fakeRNBlues.disconnectA2dp).toHaveBeenCalledWith(false);
    await disconnect(true);
    expect(fakeRNBlues.disconnectA2dp).toHaveBeenLastCalledWith(true);
  });

  it('closes the native module', async () => {
    await close();
    expect(fakeRNBlues.close).toHaveBeenCalled();
  });
});
