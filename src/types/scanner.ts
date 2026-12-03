export type AppTab = 'scanner' | 'model' | 'adb-import' | 'troubleshoot';

export type ConnectionMode = 'disconnected' | 'webusb' | 'adb-paste' | 'demo';

export type ThreatSeverity = 'critical' | 'high' | 'medium' | 'safe';

export interface UserSession {
  username: string;
  gmail: string;
  gmailVerifiedOnPc: boolean;
  loggedInAt: string;
}

export interface StoredAccount {
  username: string;
  password: string;
  gmail: string;
  createdAt: string;
}

export interface PhoneDeviceInfo {
  connectionMode: ConnectionMode;
  model: string;
  manufacturer: string;
  brand: string;
  androidVersion: string;
  sdkVersion: string;
  serialNumber: string;
  cpuAbi: string;
  securityPatch: string;
  usbVendorId?: string;
  usbProductId?: string;
  adbAuthorized: boolean;
  usbDebuggingEnabled: boolean;
}

export interface ScannedApp {
  id: string;
  appName: string;
  packageName: string;
  version: string;
  sizeMb: number;
  severity: ThreatSeverity;
  threatType: string;
  reasonKh: string;
  installSource: string;
  removed: boolean;
}

export interface RemovalLogEntry {
  id: string;
  timestamp: string;
  packageName: string;
  appName: string;
  method: string;
  status: 'removed' | 'command-ready';
}
