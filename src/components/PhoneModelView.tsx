import { Smartphone, Usb, CheckCircle2, AlertTriangle, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { PhoneDeviceInfo } from '../types/scanner';

interface PhoneModelViewProps {
  device: PhoneDeviceInfo | null;
  onConnectWebUsb: () => void;
  onLoadDemo: (presetId: string) => void;
  usbConnecting: boolean;
}

export function PhoneModelView({
  device,
  onConnectWebUsb,
  onLoadDemo,
  usbConnecting,
}: PhoneModelViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopySpec = () => {
    if (!device) return;
    const text = [
      `Model: ${device.model}`,
      `Manufacturer: ${device.manufacturer}`,
      `Brand: ${device.brand}`,
      `Android: ${device.androidVersion} (SDK ${device.sdkVersion})`,
      `Serial: ${device.serialNumber}`,
      `CPU ABI: ${device.cpuAbi}`,
      `USB IDs: ${device.usbVendorId || 'N/A'} : ${device.usbProductId || 'N/A'}`,
    ].join('\n');
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (!device) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600">
          <Smartphone className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          មិនទាន់មានទូរសព្ទភ្ជាប់មកកាន់កុំព្យូទ័រទេ
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
          មុននឹងមើលម៉ូដែលទូរសព្ទ សូមដោតខ្សែ USB ចូលទូរសព្ទ ហើយបើកមុខងារ <strong>USB Debugging</strong> នៅក្នុងទូរសព្ទ រួចចុចប៊ូតុងភ្ជាប់ខាងក្រោម។
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onConnectWebUsb}
            disabled={usbConnecting}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Usb className="h-4 w-4" />
            <span>{usbConnecting ? 'កំពុងស្វែងរក USB...' : 'ភ្ជាប់ទូរសព្ទតាម USB'}</span>
          </button>
          <button
            type="button"
            onClick={() => onLoadDemo('samsung-a54')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <span>សាកល្បងមើលគំរូម៉ូដែលទូរសព្ទ</span>
          </button>
        </div>
      </div>
    );
  }

  const rows = [
    { label: 'ម៉ូដែលទូរសព្ទ (Phone Model)', value: device.model, mono: true },
    { label: 'ក្រុមហ៊ុនផលិត (Manufacturer)', value: device.manufacturer, mono: false },
    { label: 'ម៉ាកយីហោ (Brand)', value: device.brand, mono: false },
    { label: 'កំណែ Android (OS Version)', value: `Android ${device.androidVersion} (SDK ${device.sdkVersion})`, mono: true },
    { label: 'លេខ Serial (Serial Number)', value: device.serialNumber, mono: true },
    { label: 'ស្ថាបត្យកម្ម CPU (ABI)', value: device.cpuAbi, mono: true },
    { label: 'Security Patch', value: device.securityPatch, mono: true },
    {
      label: 'USB Vendor / Product ID',
      value: device.usbVendorId ? `${device.usbVendorId} : ${device.usbProductId}` : 'ADB Bridge',
      mono: true,
    },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>ព័ត៌មានម៉ូដែលទូរសព្ទ</span>
            <span aria-hidden="true">·</span>
            <span>
              {device.connectionMode === 'webusb'
                ? 'ភ្ជាប់តាម WebUSB ផ្ទាល់'
                : device.connectionMode === 'adb-paste'
                  ? 'ទិន្នន័យពី ADB Command'
                  : 'ទូរសព្ទសាកល្បង (Demo Mode)'}
            </span>
          </div>
          <h2 className="mt-1 text-xl font-bold text-slate-900">{device.model}</h2>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
              device.adbAuthorized ? 'text-emerald-700' : 'text-amber-700'
            }`}
          >
            {device.adbAuthorized ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            <span>
              {device.adbAuthorized ? 'ស្គាល់ USB Debugging រួចរាល់' : 'សូមអនុញ្ញាត Allow USB debugging'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopySpec}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'បានចម្លង' : 'ចម្លងព័ត៌មាន'}</span>
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={row.label} className="hover:bg-slate-50/70">
                <td className="py-3 pr-4 text-sm font-medium text-slate-600 w-1/3">{row.label}</td>
                <td
                  className={`py-3 text-sm font-semibold text-slate-900 ${
                    row.mono ? 'font-mono tabular-nums' : ''
                  }`}
                >
                  {row.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
