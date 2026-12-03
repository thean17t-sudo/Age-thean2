import { useState } from 'react';
import { Terminal, Download, Copy, Check, Play } from 'lucide-react';
import { buildWindowsBatchScript } from '../utils/webUsb';

interface AdbImportViewProps {
  onImportAdbOutput: (rawText: string) => void;
}

const ADB_QUICK_COMMAND = 'adb devices -l && adb shell getprop && adb shell pm list packages -3';

export function AdbImportView({ onImportAdbOutput }: AdbImportViewProps) {
  const [rawText, setRawText] = useState('');
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleCopyCommand = () => {
    navigator.clipboard?.writeText(ADB_QUICK_COMMAND);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 1800);
  };

  const handleDownloadBatch = () => {
    const content = buildWindowsBatchScript();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'thean-adb-scan.bat';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleAnalyze = () => {
    setErrorMsg('');
    if (!rawText.trim()) {
      setErrorMsg('សូមបិទភ្ជាប់ (Paste) លទ្ធផលពី ADB Terminal ឬឯកសារ thean_device_report.txt ជាមុនសិន។');
      return;
    }
    onImportAdbOutput(rawText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              ភ្ជាប់តាម ADB Command នៅលើកុំព្យូទ័រ (សម្រាប់ទូរសព្ទពិត)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              ប្រសិនបើ Browser មិនអនុញ្ញាត WebUSB ឬអ្នកមាន ADB Driver លើ Windows រួចហើយ សូមដំណើរការ Script ខាងក្រោម ហើយ Paste លទ្ធផលមកទីនេះ។
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadBatch}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4 text-blue-700" />
            <span>ទាញយក Script (.bat)</span>
          </button>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between gap-4 mb-2">
            <span className="text-xs font-semibold text-slate-700">
              ឬបើក CMD / PowerShell លើកុំព្យូទ័រ រួចវាយ Command នេះ៖
            </span>
            <button
              type="button"
              onClick={handleCopyCommand}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
            >
              {copiedCmd ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedCmd ? 'បានចម្លង Command' : 'ចម្លង Command'}</span>
            </button>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-950 px-4 py-3 text-xs font-mono text-slate-100 overflow-x-auto">
            <Terminal className="h-4 w-4 shrink-0 text-slate-400" />
            <code className="whitespace-nowrap">{ADB_QUICK_COMMAND}</code>
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="adb-output-input" className="block text-sm font-semibold text-slate-800">
            បិទភ្ជាប់ (Paste) លទ្ធផលពី ADB ឬបញ្ជី package:
          </label>
          <textarea
            id="adb-output-input"
            rows={8}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={`ឧទាហរណ៍៖\n[ro.product.model]: [SM-A546E]\n[ro.product.manufacturer]: [Samsung]\n[ro.build.version.release]: [14]\npackage:com.facebook.katana\npackage:com.popads.overlay.ad\npackage:com.fast.cleaner.ram.booster`}
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          {errorMsg && <p className="mt-2 text-xs font-medium text-red-700">{errorMsg}</p>}
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={handleAnalyze}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
          >
            <Play className="h-4 w-4" />
            <span>វិភាគម៉ូដែល និងស្កេនមេរោគ</span>
          </button>
        </div>
      </div>
    </div>
  );
}
