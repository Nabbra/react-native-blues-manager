type Handler = (payload?: unknown) => void;

export const listeners: Record<string, Set<Handler>> = {};

export class FakeEventEmitter {
  addListener(eventName: string, handler: Handler) {
    listeners[eventName] = listeners[eventName] ?? new Set();
    listeners[eventName].add(handler);
    return { remove: () => listeners[eventName].delete(handler) };
  }

  emit(eventName: string, payload?: unknown) {
    (listeners[eventName] ?? new Set()).forEach((handler) => handler(payload));
  }
}

export const fakeRNBlues = {
  initializeBluetooth: jest.fn(async () => true),
  isBluetoothAvailable: jest.fn(async () => true),
  isBluetoothEnabled: jest.fn(async () => true),
  requestBluetoothEnabled: jest.fn(async () => true),
  disableBluetooth: jest.fn(async () => true),
  deviceList: jest.fn(async () => []),
  getConnectedA2dpDevice: jest.fn(async () => null),
  getConnectionState: jest.fn(async () => 2),
  startScan: jest.fn(async () => true),
  stopScan: jest.fn(async () => true),
  connectA2dp: jest.fn(async (address: string) => ({
    id: address,
    address,
    name: 'Buds',
    bonded: true,
  })),
  disconnectA2dp: jest.fn(async () => true),
  close: jest.fn(async () => undefined),
};

export const fakeReactNative = (rnBlues: unknown = fakeRNBlues) => ({
  NativeModules: { RNBlues: rnBlues },
  NativeEventEmitter: FakeEventEmitter,
});
