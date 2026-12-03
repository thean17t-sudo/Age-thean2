import React, { useState } from 'react';
import { Eye, EyeOff, Mail, ShieldCheck, User, KeyRound, CheckCircle2, AlertCircle, Usb } from 'lucide-react';
import { StoredAccount, UserSession } from '../types/scanner';
import { SocialLinksRow } from './SocialLinksRow';

interface LoginScreenProps {
  onAuthenticated: (session: UserSession) => void;
}

const ACCOUNTS_STORAGE_KEY = 'thean_pc_antivirus_accounts_v1';

function loadStoredAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStoredAccounts(accounts: StoredAccount[]) {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

export function LoginScreen({ onAuthenticated }: LoginScreenProps) {
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [gmail, setGmail] = useState('');
  const [gmailConfirmedOnPc, setGmailConfirmedOnPc] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedUser = username.trim();
    const trimmedGmail = gmail.trim().toLowerCase();

    if (!trimmedUser) {
      setErrorMsg('សូមបញ្ចូលឈ្មោះចុះឈ្មោះ (Username) ជាមុនសិន។');
      return;
    }

    if (!password || password.length < 4) {
      setErrorMsg('សូមបញ្ចូលលេខកូដ (Password) យ៉ាងតិច ៤ តួអក្សរ (ប្រយ័ត្នអក្សរធំ-តូច)។');
      return;
    }

    if (!trimmedGmail || !/^[^\s@]+@gmail\.com$/i.test(trimmedGmail)) {
      setErrorMsg('តម្រូវការចាំបាច់៖ សូមបញ្ចូលគណនី Gmail ដែលត្រឹមត្រូវ (ឧទាហរណ៍៖ name@gmail.com) នៅលើកុំព្យូទ័រ។');
      return;
    }

    if (!gmailConfirmedOnPc) {
      setErrorMsg('សូមបើក Browser ឬកម្មវិធីអ៊ីមែលលើកុំព្យូទ័រ ដើម្បីពិនិត្យថាគណនី Gmail ត្រូវបាន Login រួចរាល់។');
      return;
    }

    const accounts = loadStoredAccounts();

    if (authMode === 'login') {
      const matched = accounts.find((acc) => acc.username === trimmedUser);
      if (!matched) {
        setErrorMsg('រកមិនឃើញឈ្មោះចុះឈ្មោះនេះទេ។ សូមពិនិត្យអក្សរធំ-តូច ឬចុច "ចុះឈ្មោះថ្មី"។');
        return;
      }
      if (matched.password !== password) {
        setErrorMsg('លេខកូដមិនត្រឹមត្រូវទេ។ សូមពិនិត្យអក្សរធំ-តូច (Case-sensitive) ឱ្យបានត្រឹមត្រូវ។');
        return;
      }
      if (matched.gmail.toLowerCase() !== trimmedGmail) {
        setErrorMsg('អ៊ីមែល Gmail មិនត្រូវគ្នានឹងគណនីដែលបានចុះឈ្មោះទេ។');
        return;
      }
    } else {
      const exists = accounts.some((acc) => acc.username === trimmedUser);
      if (exists) {
        const matched = accounts.find((acc) => acc.username === trimmedUser);
        if (matched && matched.password === password && matched.gmail.toLowerCase() === trimmedGmail) {
          onAuthenticated({
            username: trimmedUser,
            gmail: trimmedGmail,
            gmailVerifiedOnPc: true,
            loggedInAt: new Date().toISOString(),
          });
          return;
        }
        setErrorMsg('ឈ្មោះចុះឈ្មោះនេះមានរួចហើយ។ សូមប្តូរឈ្មោះថ្មី ឬប្តូរទៅ "ចូលប្រើគណនី"។');
        return;
      }

      const updated: StoredAccount[] = [
        ...accounts,
        {
          username: trimmedUser,
          password,
          gmail: trimmedGmail,
          createdAt: new Date().toISOString(),
        },
      ];
      saveStoredAccounts(updated);
    }

    onAuthenticated({
      username: trimmedUser,
      gmail: trimmedGmail,
      gmailVerifiedOnPc: true,
      loggedInAt: new Date().toISOString(),
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top 3-zone bar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <div className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            កម្មវិធីចាប់មេរោគ THEAN
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <span className="whitespace-nowrap shrink-0">ប្រើនៅលើកុំព្យូទ័រ (PC Tool)</span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="whitespace-nowrap shrink-0">USB Debugging / ADB</span>
          </nav>
          <div className="text-xs font-medium text-slate-600 whitespace-nowrap shrink-0">
            ចាប់តែកម្មវិធីមេរោគទេ
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Auth Form */}
          <section className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 text-balance">
                    ចូលប្រើប្រាស់កម្មវិធីលើកុំព្យូទ័រ
                  </h1>
                  <p className="mt-1.5 text-sm text-slate-600">
                    បំពេញឈ្មោះ លេខកូដ និងភ្ជាប់ Gmail ដើម្បីចូលទៅកាន់ផ្ទាំងស្កេនមេរោគទូរសព្ទ។
                  </p>
                </div>
                <ShieldCheck className="h-8 w-8 shrink-0 text-blue-700" />
              </div>

              {/* Segmented Auth Mode */}
              <div className="mt-6 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setErrorMsg('');
                  }}
                  className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    authMode === 'register'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  ចុះឈ្មោះថ្មី
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setErrorMsg('');
                  }}
                  className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    authMode === 'login'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  មានគណនីរួចហើយ
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                {/* Username */}
                <div>
                  <label htmlFor="thean-username" className="block text-sm font-semibold text-slate-800">
                    ចុះឈ្មោះ (Username)
                  </label>
                  <div className="relative mt-2">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="thean-username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="បញ្ចូលឈ្មោះចុះឈ្មោះរបស់អ្នក..."
                      autoComplete="username"
                      className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>
                </div>

                {/* Password / Code */}
                <div>
                  <label htmlFor="thean-password" className="block text-sm font-semibold text-slate-800">
                    លេខកូដ (Password)
                  </label>
                  <div className="relative mt-2">
                    <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="thean-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="បញ្ចូលលេខកូដសម្ងាត់ (ប្រយ័ត្នអក្សរធំ-តូច)..."
                      autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                      className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'លាក់លេខកូដ' : 'បង្ហាញលេខកូដ'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Gmail */}
                <div>
                  <label htmlFor="thean-gmail" className="block text-sm font-semibold text-slate-800">
                    ជាប់ Gmail នៅក្នុងកុំព្យូទ័រ
                  </label>
                  <div className="relative mt-2">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="thean-gmail"
                      type="email"
                      value={gmail}
                      onChange={(e) => setGmail(e.target.value)}
                      placeholder="example@gmail.com"
                      autoComplete="email"
                      className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>
                  <label className="mt-3 flex items-start gap-2.5 cursor-pointer text-xs text-slate-600 select-none">
                    <input
                      type="checkbox"
                      checked={gmailConfirmedOnPc}
                      onChange={(e) => setGmailConfirmedOnPc(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                    />
                    <span>
                      ខ្ញុំបានពិនិត្យនៅក្នុង Browser ឬកម្មវិធីអ៊ីមែលលើកុំព្យូទ័រថាគណនី Gmail ត្រូវបាន Login រួចរាល់។
                    </span>
                  </label>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  {authMode === 'register' ? 'ចុះឈ្មោះ និងបើកកម្មវិធី THEAN' : 'ចូលប្រើកម្មវិធី THEAN'}
                </button>
              </form>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500">
              ចំណាំ៖ ឈ្មោះចុះឈ្មោះ និងលេខកូដត្រូវគោរពតាមអក្សរធំ-តូច (Case-sensitive) ដើម្បីសុវត្ថិភាព។
            </div>
          </section>

          {/* Right Column: Overview & Prerequisites */}
          <section className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-8 flex flex-col justify-between gap-6">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                រូបរាងខាងក្នុង និងមុខងារសំខាន់ៗ
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                ឧបករណ៍កុំព្យូទ័រសម្រាប់ភ្ជាប់ទូរសព្ទតាមខ្សែ USB និងមុខងារ USB Debugging ដើម្បីចាប់តែកម្មវិធីមេរោគ។
              </p>

              <div className="mt-6 divide-y divide-slate-100 border-y border-slate-100">
                <div className="flex items-start gap-4 py-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-blue-700 font-semibold text-sm">
                    ០១
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">ស្វែងរកកម្មវិធីមេរោគ</h3>
                    <p className="mt-1 text-sm text-slate-600">
                      ស្កេនរកកម្មវិធីមេរោគ កម្មវិធីផ្ទាំងលោតរំខាន (Adware) និងកម្មវិធីបន្លំប្រព័ន្ធនៅក្នុងទូរសព្ទ។
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 py-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-red-700 font-semibold text-sm">
                    ០២
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">លុបកម្មវិធីមេរោគក្នុងទូរសព្ទ</h3>
                    <p className="mt-1 text-sm text-slate-600">
                      លុបចោលកម្មវិធីមេរោគដែលរកឃើញដោយមិនប៉ះពាល់ដល់កម្មវិធីធម្មតា ឬឯកសារផ្ទាល់ខ្លួន។
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 py-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-emerald-700 font-semibold text-sm">
                    ០៣
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">មើលម៉ូដែលទូរសព្ទ (Phone Model)</h3>
                    <p className="mt-1 text-sm text-slate-600">
                      អាន និងបង្ហាញម៉ូដែលទូរសព្ទ កំណែ Android និងលេខ Serial ពេលភ្ជាប់តាមខ្សែ USB។
                    </p>
                  </div>
                </div>
              </div>

              {/* Pre-use USB Reminder */}
              <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-start gap-3">
                  <Usb className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                  <div className="text-sm text-amber-950">
                    <div className="font-semibold">លក្ខខណ្ឌមុននឹងប្រើប្រាស់</div>
                    <p className="mt-1 text-xs leading-relaxed text-amber-900">
                      ត្រូវដោតខ្សែ USB ចូលទូរសព្ទ និងបើកមុខងារ <strong>USB Debugging</strong> នៅក្នុងទូរសព្ទជាមុន ទើបកុំព្យូទ័រអាចស្គាល់ទូរសព្ទបាន។
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 text-xs text-slate-600">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>ជំហានដោះស្រាយបញ្ហា (Gmail, USB Debugging, ADB Driver) មាននៅក្នុងកម្មវិធីស្រាប់</span>
              </div>
            </div>

            {/* Social Links Section */}
            <div className="border-t border-slate-100 pt-5">
              <div className="mb-3 text-xs font-semibold text-slate-700">
                បណ្តាញទំនាក់ទំនងផ្លូវការ THEAN
              </div>
              <SocialLinksRow compact />
            </div>
          </section>
        </div>

        {/* 3-Step Troubleshooting Guide directly accessible before login */}
        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-8">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900">
              ជំហានដោះស្រាយបញ្ហាក្នុងការចូលប្រើ ឬកុំព្យូទ័រមិនស្គាល់ទូរសព្ទ
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              ប្រសិនបើអ្នកកំពុងជួបបញ្ហាក្នុងការចូលប្រើ ឬកុំព្យូទ័រមិនស្គាល់ទូរសព្ទ សូមអនុវត្តតាមជំហានខាងក្រោម៖
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-5">
              <div className="text-xs font-semibold text-blue-700">១. ពិនិត្យគណនី Gmail និងព័ត៌មានចូលប្រើ</div>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">
                បើកកម្មវិធីរុករក (Browser) ឬកម្មវិធីអ៊ីមែលនៅលើកុំព្យូទ័រ ហើយពិនិត្យមើលថាមានគណនី Gmail ត្រូវបាន Login រួចរាល់។ បញ្ចូលឈ្មោះចុះឈ្មោះ និងលេខកូដឱ្យបានត្រឹមត្រូវតាមអក្សរធំ-តូច។
              </p>
              <div className="mt-3 text-xs font-medium text-emerald-700">
                Verification: ចូលទៅដល់ផ្ទាំងមុខងារចម្បងដោយមិនលោតសារបដិសេធគណនី។
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-5">
              <div className="text-xs font-semibold text-slate-800">២. បើកមុខងារ USB Debugging លើទូរសព្ទ</div>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">
                ចូល Settings &gt; About phone រួចចុចលើ Build number ៧ដងជាប់គ្នាដើម្បីបើក Developer options។ បន្ទាប់មកចូល Developer options ហើយបើក USB debugging។
              </p>
              <div className="mt-3 text-xs font-medium text-slate-800">
                Verification: ពេលដោតខ្សែ USB ទូរសព្ទបង្ហាញ “Allow USB debugging?” ហើយចុច Allow។
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-5">
              <div className="text-xs font-semibold text-slate-800">៣. ភ្ជាប់ខ្សែ USB និងពិនិត្យ Driver</div>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">
                ដោតខ្សែ USB ដែលមានគុណភាពល្អ (ផ្ទេរទិន្នន័យបាន) ភ្ជាប់ទូរសព្ទទៅកុំព្យូទ័រ។ បើមិនស្គាល់ សូមប្តូររន្ធ USB ឬដំឡើង ADB/USB Driver សម្រាប់ម៉ូដែលទូរសព្ទនោះ។
              </p>
              <div className="mt-3 text-xs font-medium text-slate-800">
                Verification: កម្មវិធីអាចអាន និងបង្ហាញឈ្មោះម៉ូដែលទូរសព្ទ (Check Phone Model)។
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
