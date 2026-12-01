export const HR_SERVICE = '0000180d-0000-1000-8000-00805f9b34fb';
export const HR_MEASUREMENT = '00002a37-0000-1000-8000-00805f9b34fb';
export const BATTERY_SERVICE = '0000180f-0000-1000-8000-00805f9b34fb';
export const BATTERY_LEVEL = '00002a19-0000-1000-8000-00805f9b34fb';
export class WebBluetoothTransport {
  constructor(bluetooth=globalThis.navigator?.bluetooth) { this.bluetooth=bluetooth; this.devices=new Map(); this.links=new Map(); }
  async initialize() { if (!this.bluetooth) throw new Error('Open this page in Bluefy on iPhone/iPad, or Chrome/Edge on desktop.'); }
  async requestDevice() {
    const device=await this.bluetooth.requestDevice({filters:[{services:[HR_SERVICE]}],optionalServices:[BATTERY_SERVICE]});
    if (!device.gatt) throw new Error('Selected device does not expose GATT.');
    this.devices.set(device.id,device); return {deviceId:device.id,name:device.name};
  }
  async connect(id,onDisconnect) {
    const d=this.devices.get(id); if(!d)throw new Error('Select a sensor first.');
    if(this.links.has(id)) await this.disconnect(id);
    const link={device:d,server:null,characteristic:null,onValue:null,onDisconnect:()=>{this.detach(id,link);onDisconnect();}};
    this.links.set(id,link); d.addEventListener('gattserverdisconnected',link.onDisconnect);
    try {link.server=await d.gatt.connect(); if(this.links.get(id)!==link)throw new Error('Connection lost');}
    catch(e){this.detach(id,link);throw e;}
  }
  async subscribe(id,onValue) {
    const l=this.links.get(id); if(!l?.server)throw new Error('Not connected.');
    const service=await l.server.getPrimaryService(HR_SERVICE);
    l.characteristic=await service.getCharacteristic(HR_MEASUREMENT);
    if(this.links.get(id)!==l)throw new Error('Connection lost');
    l.onValue=e=>{const value=e.target?.value;if(value instanceof DataView)onValue(value);};
    l.characteristic.addEventListener('characteristicvaluechanged',l.onValue);
    try {await l.characteristic.startNotifications();}catch(e){l.characteristic.removeEventListener('characteristicvaluechanged',l.onValue);throw e;}
  }
  async unsubscribe(id) { const l=this.links.get(id); if(!l?.characteristic)return; if(l.onValue)l.characteristic.removeEventListener('characteristicvaluechanged',l.onValue); if(l.device.gatt.connected)await l.characteristic.stopNotifications(); }
  detach(id,l) { if(l.characteristic&&l.onValue)l.characteristic.removeEventListener('characteristicvaluechanged',l.onValue); l.device.removeEventListener('gattserverdisconnected',l.onDisconnect); if(this.links.get(id)===l)this.links.delete(id); }
  async disconnect(id) { const l=this.links.get(id); if(l)this.detach(id,l); const d=this.devices.get(id); if(d?.gatt?.connected)d.gatt.disconnect(); }
  async readBattery(id) { try {const l=this.links.get(id);if(!l?.server)return null;const s=await l.server.getPrimaryService(BATTERY_SERVICE);const c=await s.getCharacteristic(BATTERY_LEVEL);const v=(await c.readValue()).getUint8(0);return v<=100?v:null;}catch{return null;} }
}
