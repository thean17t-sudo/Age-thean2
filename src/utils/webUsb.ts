import { PhoneDeviceInfo } from '../types/scanner';

// Standard Android OEM USB Vendor IDs + ADB Interface Descriptor
const ANDROID_USB_FILTERS: Array<{ vendorId?: number; classCode?: number; subclassCode?: number; protocolCode?: number }> = [
  { classCode: 0xff, subclassCode: 0x42, protocolCode: 0x01 }, // ADB interface
  { vendorId: 0x04e8 }, // Samsung
  { vendorId: 0x2717 }, // Xiaomi
  { vendorId: 0x18d1 }, // Google
  { vendorId: 0x22d9 }, // OPPO / Realme
  { vendorId: 0x2d95 }, // Vivo
  { vendorId: 0x12d1 }, // Huawei
  { vendorId: 0x2a70 }, // OnePlus
  { vendorId: 0x0e8d }, // MediaTek
  { vendorId: 0x05c6 }, // Qualcomm
  { vendorId: 0x0b05 }, // ASUS
  { vendorId: 0x17ef }, // Lenovo / Motorola
  { vendorId: 0x22b8 }, // Motorola
];

const VENDOR_NAME_MAP: Record<number, string> = {
  0x04e8: 'Samsung',
  0x2717: 'Xiaomi',
  0x18d1: 'Google',
  0x22d9: 'OPPO / Realme',
  0x2d95: 'Vivo',
  0x12d1: 'Huawei',
  0x2a70: 'OnePlus',
  0x0e8d: 'MediaTek Android',
  0x05c6: 'Qualcomm Android',
  0x0b05: 'ASUS',
  0x22b8: 'Motorola',
};

interface UsbAlternate {
  interfaceClass: number;
  interfaceSubclass: number;
  interfaceProtocol: number;
}

interface UsbInterface {
  alternate: UsbAlternate;
}

interface UsbConfiguration {
  interfaces: UsbInterface[];
}

interface WebUsbDevice {
  vendorId: number;
  productId: number;
  manufacturerName?: string;
  productName?: string;
  serialNumber?: string;
  configuration?: UsbConfiguration | null;
  configurations?: UsbConfiguration[];
}

interface NavigatorWithUsb extends Navigator {
  usb?: {
    requestDevice: (options: { filters: typeof ANDROID_USB_FILTERS }) => Promise<WebUsbDevice>;
    getDevices: () => Promise<WebUsbDevice[]>;
  };
}

export function isWebUsbSupported(): boolean {
  return typeof navigator !== 'undefined' && 'usb' in navigator && Boolean((navigator as NavigatorWithUsb).usb);
}

function formatHexId(num: number): string {
  return `0x${num.toString(16).toUpperCase().padStart(4, '0')}`;
}

function hasAdbInterface(device: WebUsbDevice): boolean {
  const configs = device.configurations || (device.configuration ? [device.configuration] : []);
  for (const cfg of configs) {
    for (const iface of cfg.interfaces || []) {
      const alt = iface.alternate;
      if (alt && alt.interfaceClass === 0xff && alt.interfaceSubclass === 0x42 && alt.interfaceProtocol === 0x01) {
        return true;
      }
    }
  }
  return false;
}

export async function connectAndroidViaWebUsb(): Promise<{
  device?: PhoneDeviceInfo;
  errorKh?: string;
}> {
  if (!isWebUsbSupported()) {
    return {
      errorKh:
        'កម្មវិធីរុករក (Browser) នេះមិនគាំទ្រ WebUSB ទេ។ សូមប្រើ Google Chrome ឬ Microsoft Edge នៅលើកុំព្យូទ័រ ឬប្រើវិធីបញ្ចូលទិន្នន័យ ADB ដោយផ្ទាល់។',
    };
  }

  try {
    const usb = (navigator as NavigatorWithUsb).usb!;
    const usbDevice = await usb.requestDevice({ filters: ANDROID_USB_FILTERS });

    const vendorGuess = VENDOR_NAME_MAP[usbDevice.vendorId] || usbDevice.manufacturerName || 'Android Device';
    const adbDetected = hasAdbInterface(usbDevice);

    const device: PhoneDeviceInfo = {
      connectionMode: 'webusb',
      model: usbDevice.productName || `${vendorGuess} USB Device`,
      manufacturer: usbDevice.manufacturerName || vendorGuess,
      brand: vendorGuess,
      androidVersion: adbDetected ? 'ADB Ready (USB Detected)' : 'USB Connected (Enable Debugging)',
      sdkVersion: 'USB',
      serialNumber: usbDevice.serialNumber || 'Unknown Serial',
      cpuAbi: 'ARM64 / Android',
      securityPatch: 'Direct USB Connection',
      usbVendorId: formatHexId(usbDevice.vendorId),
      usbProductId: formatHexId(usbDevice.productId),
      adbAuthorized: adbDetected,
      usbDebuggingEnabled: adbDetected,
    };

    return { device };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (message.toLowerCase().includes('no device selected') || message.toLowerCase().includes('cancelled')) {
      return {
        errorKh: 'មិនមានទូរសព្ទត្រូវបានជ្រើសរើសទេ។ សូមដោតខ្សែ USB និងបើក USB Debugging នៅលើទូរសព្ទជាមុន។',
      };
    }
    if (message.toLowerCase().includes('permissions policy') || message.toLowerCase().includes('access denied')) {
      return {
        errorKh:
          'បរិយាកាស Preview នេះបិទសិទ្ធិ WebUSB ផ្ទាល់។ សូមប្រើផ្ទាំង "បញ្ចូលលទ្ធផល ADB" ឬ "សាកល្បងទូរសព្ទ Demo" ជំនួសវិញ។',
      };
    }
    return {
      errorKh: `ការភ្ជាប់ USB មិនជោគជ័យ៖ ${message}`,
    };
  }
}

export function buildWindowsBatchScript(): string {
  return `@echo off
chcp 65001 > nul
echo ============================================
echo   THEAN PC Antivirus - ADB Device Scanner
echo ============================================
echo.
adb devices -l > thean_device_report.txt
echo ---PROPS--- >> thean_device_report.txt
adb shell getprop ro.product.model >> thean_device_report.txt
adb shell getprop >> thean_device_report.txt
echo ---PACKAGES--- >> thean_device_report.txt
adb shell pm list packages -3 >> thean_device_report.txt
echo.
echo Done! Saved to thean_device_report.txt
echo Copy the contents of thean_device_report.txt into THEAN PC Tool.
pause
`;
}

export function buildBatchUninstallScript(packageNames: string[]): string {
  const lines = [
    '@echo off',
    'chcp 65001 > nul',
    'echo Removing detected malware apps via ADB...',
    ...packageNames.map((pkg) => `echo Uninstalling ${pkg}...\nadb uninstall ${pkg} || adb shell pm uninstall --user 0 ${pkg}`),
    'echo Completed!',
    'pause',
  ];
  return lines.join('\r\n');
}
