import { decodeHeartRate } from './heart-rate.js';
const initial = () => ({ status: 'idle', device: null, sample: null, batteryPercent: null, error: null, packetError: null, received: 0 });
const message = (e) => e instanceof Error ? e.message : String(e);
export class FitnessSensorManager {
    transport;
    state = initial();
    listeners = new Set();
    samples = new Set();
    epoch = 0;
    busy = false;
    lastDevice = null;
    constructor(transport) {
        this.transport = transport;
    }
    getSnapshot = () => this.state;
    subscribe = (fn) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
    onSample = (fn) => { this.samples.add(fn); return () => { this.samples.delete(fn); }; };
    update(patch) { this.state = { ...this.state, ...patch }; for (const fn of this.listeners) {
        try {
            fn();
        }
        catch (e) {
            console.error('Sensor observer', e);
        }
    } }
    connect = () => this.open(false);
    reconnect = () => this.open(true);
    async open(reuse) {
        if (this.busy || this.state.status === 'connected')
            return;
        if (reuse && !this.lastDevice)
            return;
        this.busy = true;
        const token = ++this.epoch;
        let device = null;
        let attempted = false;
        this.update({ ...initial(), status: 'connecting' });
        try {
            // On web, the chooser must be opened in the user-initiated call path.
            await this.transport.initialize();
            device = reuse ? this.lastDevice : await this.transport.requestDevice();
            this.lastDevice = device;
            this.update({ device });
            attempted = true;
            const id = device.deviceId;
            await this.transport.connect(id, () => {
                if (token !== this.epoch)
                    return;
                ++this.epoch;
                this.update({ status: 'disconnected', sample: null, batteryPercent: null, error: null });
            });
            if (token !== this.epoch)
                throw new Error('Connection lost');
            await this.transport.subscribe(id, value => {
                if (token !== this.epoch)
                    return;
                let sample;
                try {
                    sample = { ...decodeHeartRate(value), timestamp: new Date().toISOString(), deviceId: id, protocol: 'ble', source: 'live' };
                }
                catch (e) {
                    this.update({ packetError: message(e) });
                    return;
                }
                this.update({ sample, received: this.state.received + 1, packetError: null });
                for (const fn of this.samples) {
                    try {
                        fn(sample);
                    }
                    catch (e) {
                        console.error('Sample observer', e);
                    }
                }
            });
            if (token !== this.epoch)
                throw new Error('Connection lost');
            this.update({ status: 'connected' });
            try {
                const batteryPercent = await this.transport.readBattery(id);
                if (token === this.epoch)
                    this.update({ batteryPercent });
            }
            catch { /* optional characteristic */ }
        }
        catch (e) {
            if (token === this.epoch) {
                ++this.epoch;
                this.update({ status: 'error', sample: null, batteryPercent: null, error: message(e) });
            }
            if (attempted && device) {
                try {
                    await this.transport.unsubscribe(device.deviceId);
                }
                catch { }
                try {
                    await this.transport.disconnect(device.deviceId);
                }
                catch { }
            }
        }
        finally {
            this.busy = false;
            this.update({});
        }
    }
    async disconnect() {
        if (this.busy || this.state.status !== 'connected')
            return;
        this.busy = true;
        ++this.epoch;
        const id = this.state.device.deviceId;
        this.update({ status: 'disconnecting', sample: null, batteryPercent: null });
        try {
            try {
                await this.transport.unsubscribe(id);
            }
            catch { }
            await this.transport.disconnect(id);
            this.update({ status: 'disconnected', error: null });
        }
        catch (e) {
            this.update({ status: 'error', error: message(e) });
        }
        finally {
            this.busy = false;
            this.update({});
        }
    }
    get isBusy() { return this.busy; }
}
