import { useState } from 'react';
import { CheckCircle2, Mail, Smartphone, Usb, ArrowRight } from 'lucide-react';
import { UserSession, PhoneDeviceInfo, AppTab } from '../types/scanner';

interface TroubleshootingViewProps {
  session: UserSession;
  device: PhoneDeviceInfo | null;
  onNavigateTab: (tab: AppTab) => void;
}

export function TroubleshootingView({ session, device, onNavigateTab }: TroubleshootingViewProps) {
  const [step2Checked, setStep2Checked] = useState(false);
  const [step3Checked, setStep3Checked] = useState(false);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          ជំហានដោះស្រាយបញ្ហាការចូលប្រើ និងកុំព្យូទ័រមិនស្គាល់ទូរសព្ទ
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          ប្រសិនបើអ្នកកំពុងជួបបញ្ហាក្នុងការចូលប្រើ ឬកុំព្យូទ័រមិនស្គាល់ទូរសព្ទ សូមអនុវត្តតាមជំហានទាំង ៣ ខាងក្រោម៖
        </p>

        <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
          {/* Step 1 */}
          <div className="py-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-blue-700">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-blue-700">
                    ជំហានទី ១ · តម្រូវការចាំបាច់
                  </div>
                  <h3 className="mt-1 text-base font-bold text-slate-900">
                    ពិនិត្យគណនី Gmail និងព័ត៌មានចូលប្រើ
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 max-w-3xl">
                    បើកកម្មវិធីរុករក (Browser) ឬកម្មវិធីអ៊ីមែលនៅលើកុំព្យូទ័រ ហើយពិនិត្យមើលថាមានគណនី Gmail ត្រូវបាន Login រួចរាល់។ បញ្ចូលឈ្មោះចុះឈ្មោះ (Username) និងលេខកូដសម្ងាត់ (Password) ឱ្យបានត្រឹមត្រូវតាមអក្សរធំ-តូច។
                  </p>
                  <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">
                    <span className="font-semibold">ការផ្ទៀងផ្ទាត់ (Verification)៖</span> កម្មវិធីចូលទៅដល់ផ្ទាំងមុខងារចម្បងដោយមិនលោតសារបដិសេធគណនី។
                  </div>
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>បានផ្ទៀងផ្ទាត់ ({session.gmail})</span>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="py-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-500">
                    ជំហានទី ២ · អនុវត្តនៅលើទូរសព្ទ
                  </div>
                  <h3 className="mt-1 text-base font-bold text-slate-900">
                    បើកមុខងារ USB Debugging លើទូរសព្ទ
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 max-w-3xl">
                    ចូលទៅកាន់ <span className="font-mono font-medium text-slate-800">Settings &gt; About phone</span> រួចចុចលើ <span className="font-mono font-medium text-slate-800">Build number</span> ៧ដងជាប់គ្នាដើម្បីបើក Developer options។ បន្ទាប់មកត្រឡប់ក្រោយចូលទៅ <span className="font-mono font-medium text-slate-800">Developer options</span> (ឬ <span className="font-mono font-medium text-slate-800">System &gt; Developer options</span>) ហើយបើក <span className="font-mono font-medium text-slate-800">USB debugging</span>។
                  </p>
                  <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-800">
                    <span className="font-semibold">ការផ្ទៀងផ្ទាត់ (Verification)៖</span> នៅពេលដោតខ្សែ USB ទូរសព្ទបង្ហាញប្រអប់សួរថា “Allow USB debugging?” ហើយចុច <strong>Allow</strong>។
                  </div>
                </div>
              </div>
              <label className="shrink-0 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={step2Checked || Boolean(device?.usbDebuggingEnabled)}
                  onChange={(e) => setStep2Checked(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                />
                <span>បានបើក USB Debugging រួចរាល់</span>
              </label>
            </div>
          </div>

          {/* Step 3 */}
          <div className="py-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800">
                  <Usb className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-500">
                    ជំហានទី ៣ · អនុវត្តនៅលើកុំព្យូទ័រ
                  </div>
                  <h3 className="mt-1 text-base font-bold text-slate-900">
                    ភ្ជាប់ខ្សែ USB និងពិនិត្យ Driver
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 max-w-3xl">
                    ដោតខ្សែ USB ដែលមានគុណភាពល្អ (ប្រើសម្រាប់ផ្ទេរទិន្នន័យបាន) ភ្ជាប់ទូរសព្ទទៅកុំព្យូទ័រ។ ប្រសិនបើកុំព្យូទ័រមិនទាន់ស្គាល់ សូមប្តូររន្ធ USB ឬដំឡើង ADB/USB Driver សម្រាប់ម៉ូដែលទូរសព្ទនោះ។
                  </p>
                  <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-800">
                    <span className="font-semibold">ការផ្ទៀងផ្ទាត់ (Verification)៖</span> កម្មវិធីអាចអាន និងបង្ហាញឈ្មោះម៉ូដែលទូរសព្ទរបស់អ្នកបាន (Check Phone Model)។
                  </div>
                </div>
              </div>
              <div className="shrink-0 flex flex-col items-end gap-2">
                <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={step3Checked || Boolean(device)}
                    onChange={(e) => setStep3Checked(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                  <span>បានដោតខ្សែ និងដំឡើង Driver</span>
                </label>
                <button
                  type="button"
                  onClick={() => onNavigateTab('model')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
                >
                  <span>ទៅពិនិត្យម៉ូដែលទូរសព្ទ</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
