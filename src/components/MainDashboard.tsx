import { useState } from 'react';
import {
  ShieldAlert,
  Smartphone,
  Terminal,
  Wrench,
  Usb,
  LogOut,
  AlertCircle,
  CheckCircle2,
  Unplug,
} from 'lucide-react';
import {
  AppTab,
  PhoneDeviceInfo,
  RemovalLogEntry,
  ScannedApp,
  UserSession,
} from '../types/scanner';
import {
  DEMO_PHONE_PRESETS,
  analyzeAdbPackageOutput,
  classifyPackage,
  parseAdbGetPropOutput,
} from '../data/malwareEngine';
import { connectAndroidViaWebUsb } from '../utils/webUsb';
import { MalwareScannerView } from './MalwareScannerView';
import { PhoneModelView } from './PhoneModelView';
import { AdbImportView } from './AdbImportView';
import { TroubleshootingView } from './TroubleshootingView';
import { SocialLinksRow } from './SocialLinksRow';

interface MainDashboardProps {
  session: UserSession;
  onLogout: () => void;
}

export function MainDashboard({ session, onLogout }: MainDashboardProps) {
  const [activeTab, setActiveTab] = useState<AppTab>('scanner');
  const [device, setDevice] = useState<PhoneDeviceInfo | null>(null);
  const [apps, setApps] = useState<ScannedApp[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [hasScanned, setHasScanned] = useState(false);
  const [removalLogs, setRemovalLogs] = useState<RemovalLogEntry[]>([]);
  const [usbConnecting, setUsbConnecting] = useState(false);
  const [usbNotice, setUsbNotice] = useState<{ type: 'info' | 'error'; text: string } | null>(null);

  const runAnimatedScan = (targetApps: ScannedApp[]) => {
    setApps(targetApps);
    setHasScanned(false);
    setIsScanning(true);
    setScanProgress(10);

    let progress = 10;
    const timer = window.setInterval(() => {
      progress += 18;
      if (progress >= 100) {
        window.clearInterval(timer);
        setScanProgress(100);
        setIsScanning(false);
        setHasScanned(true);
      } else {
        setScanProgress(progress);
      }
    }, 110);
  };

  const handleConnectWebUsb = async () => {
    setUsbConnecting(true);
    setUsbNotice(null);
    const result = await connectAndroidViaWebUsb();
    setUsbConnecting(false);

    if (result.errorKh) {
      setUsbNotice({ type: 'error', text: result.errorKh });
      return;
    }

    if (result.device) {
      setDevice(result.device);
      setApps([]);
      setHasScanned(false);
      setUsbNotice({
        type: 'info',
        text: `បានរកឃើញឧបករណ៍ USB៖ ${result.device.model} (${result.device.usbVendorId}:${result.device.usbProductId})។ ប្រសិនបើត្រូវការបញ្ជីកម្មវិធីពេញលេញពីទូរសព្ទ សូមប្រើផ្ទាំង "បញ្ចូលទិន្នន័យ ADB"។`,
      });
      setActiveTab('model');
    }
  };

  const handleLoadDemo = (presetId: string) => {
    const preset = DEMO_PHONE_PRESETS.find((p) => p.id === presetId) || DEMO_PHONE_PRESETS[0];
    setUsbNotice(null);
    setDevice(preset.device);
    setRemovalLogs([]);
    const classified = preset.packages.map((pkg, i) => classifyPackage(pkg, i));
    setActiveTab('scanner');
    runAnimatedScan(classified);
  };

  const handleImportAdbOutput = (rawText: string) => {
    const parsedProps = parseAdbGetPropOutput(rawText);
    const scanned = analyzeAdbPackageOutput(rawText);

    const newDevice: PhoneDeviceInfo = {
      connectionMode: 'adb-paste',
      model: parsedProps.model || 'Android Device (ADB)',
      manufacturer: parsedProps.manufacturer || 'Android OEM',
      brand: parsedProps.brand || 'Android',
      androidVersion: parsedProps.androidVersion || 'Detected via ADB',
      sdkVersion: parsedProps.sdkVersion || 'ADB',
      serialNumber: parsedProps.serialNumber || 'ADB-CONNECTED',
      cpuAbi: parsedProps.cpuAbi || 'arm64-v8a',
      securityPatch: parsedProps.securityPatch || 'ADB Report',
      adbAuthorized: true,
      usbDebuggingEnabled: true,
    };

    setDevice(newDevice);
    setUsbNotice({
      type: 'info',
      text: `បានអានទិន្នន័យ ADB ជោគជ័យ៖ ម៉ូដែល ${newDevice.model} · រកឃើញ ${scanned.length} កម្មវិធី។`,
    });
    setActiveTab('scanner');
    runAnimatedScan(scanned.length > 0 ? scanned : []);
  };

  const handleStartScan = () => {
    if (!device) return;
    if (apps.length > 0) {
      runAnimatedScan(apps);
      return;
    }
    if (device.connectionMode === 'webusb') {
      setUsbNotice({
        type: 'info',
        text: 'Browser WebUSB អាចអានម៉ូដែល USB ផ្ទាល់ ប៉ុន្តែដើម្បីទាញយកបញ្ជីកម្មវិធី APK ទាំងអស់ពីទូរសព្ទ សូមដំណើរការ Script ADB នៅផ្ទាំង "ទិន្នន័យ ADB"។',
      });
      setActiveTab('adb-import');
    }
  };

  const handleRemoveApp = (appId: string) => {
    const target = apps.find((a) => a.id === appId);
    if (!target || target.removed) return;

    setApps((prev) => prev.map((a) => (a.id === appId ? { ...a, removed: true } : a)));
    const now = new Date().toLocaleTimeString('en-GB', { hour12: false });
    setRemovalLogs((prev) => [
      {
        id: `${appId}-${Date.now()}`,
        timestamp: now,
        packageName: target.packageName,
        appName: target.appName,
        method: `adb uninstall ${target.packageName}`,
        status: 'removed',
      },
      ...prev,
    ]);
  };

  const handleRemoveAllMalware = () => {
    const targets = apps.filter((a) => a.severity !== 'safe' && !a.removed);
    if (targets.length === 0) return;
    const now = new Date().toLocaleTimeString('en-GB', { hour12: false });

    setApps((prev) =>
      prev.map((a) => (a.severity !== 'safe' && !a.removed ? { ...a, removed: true } : a)),
    );
    setRemovalLogs((prev) => [
      ...targets.map((t) => ({
        id: `${t.id}-${Date.now()}`,
        timestamp: now,
        packageName: t.packageName,
        appName: t.appName,
        method: `adb uninstall ${t.packageName}`,
        status: 'removed' as const,
      })),
      ...prev,
    ]);
  };

  const handleDisconnect = () => {
    setDevice(null);
    setApps([]);
    setHasScanned(false);
    setIsScanning(false);
    setUsbNotice(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* 3-Zone Top Bar */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-20">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-3.5">
          {/* Zone 1: Single-line Brand Wordmark */}
          <div className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            កម្មវិធីចាប់មេរោគ THEAN
          </div>

          {/* Zone 2: 4 Single-Line Nav Tabs */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('scanner')}
              className={`pb-0.5 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'scanner'
                  ? 'text-blue-700 font-semibold border-b-2 border-blue-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ស្កេន និងលុបមេរោគ
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('model')}
              className={`pb-0.5 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'model'
                  ? 'text-blue-700 font-semibold border-b-2 border-blue-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              មើលម៉ូដែលទូរសព្ទ
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('adb-import')}
              className={`pb-0.5 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'adb-import'
                  ? 'text-blue-700 font-semibold border-b-2 border-blue-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ទិន្នន័យ ADB
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('troubleshoot')}
              className={`pb-0.5 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'troubleshoot'
                  ? 'text-blue-700 font-semibold border-b-2 border-blue-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ដោះស្រាយបញ្ហា
            </button>
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>ចាកចេញ ({session.username})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace with Left Sidebar */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col lg:flex-row gap-6 px-6 py-6">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 space-y-5">
          {/* Account Info */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-semibold text-slate-500">គណនីកំពុងប្រើប្រាស់</div>
            <div className="mt-1.5 text-sm font-bold text-slate-900 truncate">{session.username}</div>
            <div className="mt-0.5 font-mono text-xs text-slate-600 truncate">{session.gmail}</div>
            <div className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>Gmail លើកុំព្យូទ័ររួចរាល់</span>
            </div>
          </div>

          {/* Mobile Tabs for small screens */}
          <div className="grid grid-cols-2 gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setActiveTab('scanner')}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
                activeTab === 'scanner'
                  ? 'border-blue-700 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>ស្កេនមេរោគ</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('model')}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
                activeTab === 'model'
                  ? 'border-blue-700 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>ម៉ូដែលទូរសព្ទ</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('adb-import')}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
                activeTab === 'adb-import'
                  ? 'border-blue-700 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <Terminal className="h-3.5 w-3.5" />
              <span>ទិន្នន័យ ADB</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('troubleshoot')}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
                activeTab === 'troubleshoot'
                  ? 'border-blue-700 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>ដោះស្រាយបញ្ហា</span>
            </button>
          </div>

          {/* USB Connection Panel */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-semibold text-slate-500">ការភ្ជាប់ទូរសព្ទតាម USB</div>
            {device ? (
              <div className="mt-3 space-y-3">
                <div>
                  <div className="text-sm font-bold text-slate-900">{device.model}</div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {device.manufacturer} · Android {device.androidVersion}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDisconnect}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Unplug className="h-3.5 w-3.5" />
                  <span>ផ្តាច់ការភ្ជាប់</span>
                </button>
              </div>
            ) : (
              <div className="mt-3 space-y-2.5">
                <p className="text-xs leading-relaxed text-slate-600">
                  ដោតដុយ USB ចូលទូរសព្ទ និងបើក <strong>USB Debugging</strong> ជាមុន។
                </p>
                <button
                  type="button"
                  onClick={handleConnectWebUsb}
                  disabled={usbConnecting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                >
                  <Usb className="h-3.5 w-3.5" />
                  <span>{usbConnecting ? 'កំពុងភ្ជាប់...' : 'ភ្ជាប់ USB (WebUSB)'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Demo Switcher */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-semibold text-slate-500">ទូរសព្ទគំរូ (Demo Test)</div>
            <div className="mt-2.5 space-y-1.5">
              {DEMO_PHONE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleLoadDemo(preset.id)}
                  className={`w-full rounded-md px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                    device?.serialNumber === preset.device.serialNumber
                      ? 'bg-blue-50 text-blue-800 font-semibold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {preset.device.model}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Viewport */}
        <main className="flex-1 min-w-0 space-y-6">
          {/* 3 Primary PC Tool Modules */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => {
                setActiveTab('scanner');
                if (device && apps.length > 0 && !isScanning) {
                  handleStartScan();
                }
              }}
              className={`flex items-center gap-3.5 rounded-xl border p-4 text-left transition-colors ${
                activeTab === 'scanner'
                  ? 'border-blue-600 bg-white'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-blue-700">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">ស្វែងរកកម្មវិធីមេរោគ</div>
                <div className="mt-0.5 text-xs text-slate-500 truncate">ចាប់តែកម្មវិធីមេរោគទេ</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('scanner')}
              className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-slate-300"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-red-700">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">លុបកម្មវិធីមេរោគក្នុងទូរសព្ទ</div>
                <div className="mt-0.5 text-xs text-slate-500 truncate tabular-nums">
                  {hasScanned
                    ? `រកឃើញ ${apps.filter((a) => a.severity !== 'safe' && !a.removed).length} មេរោគ`
                    : 'រង់ចាំការស្កេន'}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('model')}
              className={`flex items-center gap-3.5 rounded-xl border p-4 text-left transition-colors ${
                activeTab === 'model'
                  ? 'border-blue-600 bg-white'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-emerald-700">
                <Smartphone className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">មើលម៉ូដែល Phone</div>
                <div className="mt-0.5 text-xs text-slate-500 truncate">
                  {device ? device.model : 'មិនទាន់ស្គាល់ទូរសព្ទ'}
                </div>
              </div>
            </button>
          </section>

          {usbNotice && (
            <div
              role="status"
              className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
                usbNotice.type === 'error'
                  ? 'border-red-200 bg-red-50 text-red-900'
                  : 'border-blue-200 bg-blue-50 text-blue-900'
              }`}
            >
              {usbNotice.type === 'error' ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
              )}
              <span>{usbNotice.text}</span>
            </div>
          )}

          {activeTab === 'scanner' && (
            <MalwareScannerView
              device={device}
              apps={apps}
              isScanning={isScanning}
              scanProgress={scanProgress}
              hasScanned={hasScanned}
              removalLogs={removalLogs}
              onStartScan={handleStartScan}
              onRemoveApp={handleRemoveApp}
              onRemoveAllMalware={handleRemoveAllMalware}
              onConnectWebUsb={handleConnectWebUsb}
              onLoadDemo={handleLoadDemo}
              onGoToAdbImport={() => setActiveTab('adb-import')}
              usbConnecting={usbConnecting}
            />
          )}

          {activeTab === 'model' && (
            <PhoneModelView
              device={device}
              onConnectWebUsb={handleConnectWebUsb}
              onLoadDemo={handleLoadDemo}
              usbConnecting={usbConnecting}
            />
          )}

          {activeTab === 'adb-import' && (
            <AdbImportView onImportAdbOutput={handleImportAdbOutput} />
          )}

          {activeTab === 'troubleshoot' && (
            <TroubleshootingView
              session={session}
              device={device}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {/* Official THEAN Social Links Footer inside Dashboard */}
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-slate-700">
                បណ្តាញទំនាក់ទំនងផ្លូវការ THEAN (Facebook · Telegram · TikTok)
              </h3>
              <span className="text-xs text-slate-500">ចាប់តែកម្មវិធីមេរោគទេ</span>
            </div>
            <SocialLinksRow />
          </section>
        </main>
      </div>
    </div>
  );
}
