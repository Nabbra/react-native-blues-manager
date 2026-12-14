import { fakeReactNative, FakeEventEmitter } from '../test-support/fake-react-native';

jest.mock('react-native', () => require('../test-support/fake-react-native').fakeReactNative());

import {
  emitBluesEvent,
  getEventHandler,
  getRegisteredEventNames,
  removeAllEvents,
  removeBluesEvent,
  setEvent,
  setEvents,
} from '../src/module';

const emit = (name: string, payload?: unknown) => new FakeEventEmitter().emit(name, payload);

afterEach(() => {
  try {
    removeAllEvents();
  } catch {}
});

describe('events', () => {
  it('delivers native events to the registered handler', () => {
    const handler = jest.fn();
    setEvent('deviceConnected', handler);
    emit('deviceConnected', { address: 'AA' });
    expect(handler).toHaveBeenCalledWith({ address: 'AA' });
    expect(getRegisteredEventNames()).toEqual(['deviceConnected']);
    expect(getEventHandler('deviceConnected')).toBeTruthy();
  });

  it('a second handler with the same name replaces the first', () => {
    const home = jest.fn();
    const calibration = jest.fn();
    setEvent('deviceDisconnected', home);
    setEvent('deviceDisconnected', calibration);
    emit('deviceDisconnected');
    expect(home).not.toHaveBeenCalled();
    expect(calibration).toHaveBeenCalledTimes(1);
  });

  it('removing the replacing handler leaves no handler at all', () => {
    const home = jest.fn();
    setEvent('deviceDisconnected', home);
    setEvent('deviceDisconnected', jest.fn());
    removeBluesEvent('deviceDisconnected');
    emit('deviceDisconnected');
    expect(home).not.toHaveBeenCalled();
    expect(getRegisteredEventNames()).toEqual([]);
  });

  it('registers many events at once and removes them all', () => {
    const a = jest.fn();
    const b = jest.fn();
    setEvents({ bluetoothStateChanged: a, deviceConnected: b });
    removeAllEvents();
    emit('bluetoothStateChanged', { state: 10 });
    emit('deviceConnected');
    expect(a).not.toHaveBeenCalled();
    expect(b).not.toHaveBeenCalled();
  });

  it('throws when removing an unknown event', () => {
    expect(() => removeBluesEvent('nothing')).toThrow('nothing');
  });

  it('emits through the shared emitter', () => {
    const handler = jest.fn();
    setEvent('custom', handler);
    emitBluesEvent('custom');
    expect(handler).toHaveBeenCalled();
  });

  it('builds the emitter from RNBlues', () => {
    expect(fakeReactNative().NativeModules.RNBlues).toBeDefined();
  });
});
