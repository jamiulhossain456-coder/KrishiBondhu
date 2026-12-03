import { useEffect, useState } from 'react';
import { ChevronDown, ClipboardCheck, Home, Leaf, LogIn, LogOut, MapPin, Sprout, WalletCards, Zap, Wifi, WifiOff, X, UserRound } from 'lucide-react';
import type { Language, TabKey, DiagnosisKey, MarketSubTab } from './types';
import { t } from './lib/i18n';
import HomePage from './pages/HomePage';
import DoctorPage from './pages/DoctorPage';
import CreditPage from './pages/CreditPage';
import MarketPage from './pages/MarketPage';
import { Toast } from './components/ui';
import AuthPage from './pages/AuthPage';
import { getCurrentSessionUser, signOut } from './lib/auth';
import type { SessionUser } from './lib/auth';
import CertificateSection from './components/profile/CertificateSection';
import QualityPage from './pages/QualityPage';
import { Modal } from './components/ui/Modal';

const navItems: { id: TabKey; icon: typeof Home; title: string; short: string }[] = [
  { id: 'home', icon: Home, title: 'Home', short: '01' },
  { id: 'doctor', icon: Leaf, title: 'Crop Doctor', short: '02' },
  { id: 'credit', icon: WalletCards, title: 'Input Credit', short: '03' },
  { id: 'market', icon: Sprout, title: 'Market & Delivery', short: '04' },
  { id: 'quality', icon: ClipboardCheck, title: 'Quality Grading', short: '05' },
];

function Brand({ compact = false }: { compact?: boolean }) {
  return <div className="flex items-center gap-2.5">
    <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-900 text-white shadow-sm"><Sprout size={22} strokeWidth={2.4} /><span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-emerald-700 bg-lime-300" /></span>
    {!compact && <div className="leading-tight"><div className="text-base font-extrabold tracking-tight text-emerald-950">KrishiBondhu</div><div className="mt-0.5 text-[10px] font-bold tracking-[.16em] text-emerald-700">কৃষিবন্ধু <span className="mx-1 text-slate-300">/</span> FARMER FIRST</div></div>}
  </div>;
}

function LanguageToggle({ lang, onChange }: { lang: Language; onChange: (value: Language) => void }) {
  return <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm" aria-label="Language selector">
    <button type="button" onClick={() => onChange('bn')} aria-pressed={lang === 'bn'} className={`rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition ${lang === 'bn' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}>বাংলা</button>
    <button type="button" onClick={() => onChange('en')} aria-pressed={lang === 'en'} className={`rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition ${lang === 'en' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}>EN</button>
  </div>;
}


type AuthMode = 'login' | 'register';

function Topbar({ lang, onChangeLang, online, onToggleOnline, onDemo, onNavigate, activeTab, currentUser, onOpenAuth, onLogout, onToast }: {
  lang: Language;
  onChangeLang: (value: Language) => void;
  online: boolean;
  onToggleOnline: () => void;
  onDemo: () => void;
  onNavigate: (tab: TabKey) => void;
  activeTab: TabKey;
  currentUser: SessionUser | null;
  onOpenAuth: (mode: AuthMode) => void;
  onLogout: () => void;
  onToast: (message: string) => void;
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileInfoOpen, setProfileInfoOpen] = useState(false);
  useEffect(() => { setProfileOpen(false); setProfileInfoOpen(false); }, [currentUser?.id]);
  const roleLabel = currentUser?.role === 'farmer' ? (lang === 'bn' ? 'কৃষক' : 'Farmer') : (lang === 'bn' ? 'দর্শনার্থী' : 'Visitor');
  return <header className="sticky top-0 z-50 border-b border-white/50 bg-white/55 shadow-[0_8px_30px_rgba(6,95,70,.05)] backdrop-blur-2xl supports-[backdrop-filter]:bg-white/45">
    <div className="mx-auto max-w-[1440px] px-3 py-3 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <button type="button" onClick={() => onNavigate('home')} className="flex shrink-0 items-center gap-2.5 text-left" aria-label="KrishiBondhu home">
          <Brand compact />
          <span className="leading-tight">
            <span className="block text-sm font-extrabold tracking-tight text-emerald-950 sm:text-base">KrishiBondhu</span>
            <span className="block text-[10px] font-bold tracking-wide text-emerald-700">কৃষিবন্ধু</span>
          </span>
        </button>
        <nav className="order-3 -mx-1 flex w-full items-center gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:order-none sm:mx-0 sm:w-auto sm:flex-1 sm:justify-center sm:overflow-visible" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return <button key={item.id} type="button" onClick={() => onNavigate(item.id)} aria-current={active ? 'page' : undefined} className={`flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-xs font-extrabold transition sm:px-3.5 ${active ? 'bg-emerald-800 text-white shadow-sm shadow-emerald-950/15' : 'text-slate-600 hover:bg-white/70 hover:text-emerald-900'}`}>
              <Icon size={15} strokeWidth={active ? 2.6 : 2} />
              <span className={lang === 'bn' ? 'font-bangla' : ''}>{t(lang, item.id)}</span>
            </button>;
          })}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:ml-0 sm:gap-2.5">
          <button type="button" onClick={onToggleOnline} title={online ? 'Switch to offline demo' : 'Switch to online demo'} className={`hidden items-center gap-1.5 rounded-full border px-3 py-2 text-[11px] font-bold transition md:inline-flex ${online ? 'border-emerald-200/80 bg-white/55 text-emerald-800 hover:bg-white/90' : 'border-amber-200 bg-amber-50/90 text-amber-800'}`}>
            {online ? <Wifi size={13} /> : <WifiOff size={13} />}{online ? t(lang, 'online') : t(lang, 'offline')}
          </button>
          <LanguageToggle lang={lang} onChange={onChangeLang} />
          {currentUser ? <div className="relative">
            <button type="button" onClick={() => setProfileOpen((old) => !old)} aria-expanded={profileOpen} aria-label={`${currentUser.fullName}, ${roleLabel}`} className="inline-flex max-w-[170px] items-center gap-2 rounded-full border border-emerald-100 bg-white/75 p-1.5 pr-2.5 shadow-sm transition hover:bg-white sm:max-w-[230px]">
              <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full bg-emerald-100 text-[11px] font-extrabold text-emerald-800">{currentUser.profileImage ? <img src={currentUser.profileImage} alt="" className="h-full w-full object-cover" /> : <span>{currentUser.fullName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('')}</span>}</span>
              <span className="inline-flex rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-extrabold text-emerald-800 sm:hidden">{roleLabel}</span>
              <span className="hidden min-w-0 text-left sm:block"><span className="block truncate text-xs font-extrabold text-slate-800">{currentUser.fullName}</span><span className="mt-0.5 block text-[10px] font-bold text-emerald-700">{roleLabel}</span></span>
              <ChevronDown size={14} className={`hidden shrink-0 text-slate-400 transition sm:block ${profileOpen ? 'rotate-180' : ''}`} />
            </button>
            {profileOpen && <div className="absolute right-0 top-full z-[70] mt-2 w-64 rounded-2xl border border-slate-100 bg-white p-3 shadow-xl shadow-emerald-950/10">
              <div className="flex items-center gap-3 border-b border-slate-100 px-1 pb-3"><span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-emerald-100 text-sm font-extrabold text-emerald-800">{currentUser.profileImage ? <img src={currentUser.profileImage} alt="" className="h-full w-full object-cover" /> : currentUser.fullName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('')}</span><span className="min-w-0"><span className="block truncate text-sm font-extrabold text-slate-900">{currentUser.fullName}</span><span className="mt-0.5 inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">{roleLabel}</span></span></div>
              <p className="break-words px-1 py-3 text-xs text-slate-500">{currentUser.contact}</p>
              {currentUser.location?.address && <p className="mb-3 flex items-start gap-1.5 px-1 text-xs leading-5 text-slate-500"><MapPin size={13} className="mt-0.5 shrink-0" />{currentUser.location.address}</p>}
              <button type="button" onClick={() => { setProfileOpen(false); setProfileInfoOpen(true); }} className="mb-1 flex w-full items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-extrabold text-emerald-800 transition hover:bg-emerald-100"><UserRound size={16} />{lang === 'bn' ? 'প্রোফাইল তথ্য' : 'Profile Info'}</button>
              <button type="button" onClick={() => { setProfileOpen(false); onLogout(); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold text-rose-700 transition hover:bg-rose-50"><LogOut size={16} />{lang === 'bn' ? 'লগ আউট' : 'Log Out'}</button>
            </div>}
          </div> : <button type="button" onClick={() => onOpenAuth('login')} className="inline-flex items-center gap-1.5 rounded-full border border-emerald-800 bg-emerald-800 px-3 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-900 sm:px-3.5"><LogIn size={14} /><span>{lang === 'bn' ? 'লগ ইন / নিবন্ধন' : 'Log In / Sign Up'}</span></button>}
          <button type="button" onClick={onDemo} className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-2.5 text-xs font-extrabold text-amber-950 shadow-sm transition hover:bg-amber-300 sm:px-3.5">
            <Zap size={14} fill="currentColor" /><span className="hidden sm:inline">{lang === 'bn' ? 'ডেমো' : 'Demo'}</span><span className="sm:hidden">⚡</span>
          </button>
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between border-t border-emerald-900/5 pt-2 md:hidden">
        <p className={`min-w-0 truncate text-[11px] font-bold text-slate-700 ${lang === 'bn' ? 'font-bangla' : ''}`}>{currentUser ? currentUser.fullName : t(lang, 'greeting')} {currentUser && <span className="mx-1 inline-flex rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-extrabold text-emerald-800">{roleLabel}</span>}<span className="font-medium text-slate-400">— {currentUser?.location?.address || t(lang, 'location')}</span></p>
        <span className={`ml-2 inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[9px] font-extrabold ${online ? 'bg-emerald-50/90 text-emerald-800' : 'bg-amber-50/90 text-amber-800'}`}><span className={`h-1.5 w-1.5 rounded-full ${online ? 'bg-emerald-500' : 'bg-amber-500'}`} />{online ? (lang === 'bn' ? 'অনলাইন' : 'Online') : (lang === 'bn' ? 'অফলাইন' : 'Offline')}</span>
      </div>
    </div>
    <Modal open={profileInfoOpen && !!currentUser} onClose={() => setProfileInfoOpen(false)} ariaLabel={lang === 'bn' ? 'প্রোফাইল তথ্য' : 'Profile Info'} size="max-w-3xl" className="bg-[#f8fafc]">
      {profileInfoOpen && currentUser && <>
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 bg-[#f8fafc] p-4 sm:p-6"><div className="flex items-center gap-3"><span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl bg-emerald-100 text-lg font-extrabold text-emerald-800">{currentUser.profileImage ? <img src={currentUser.profileImage} alt="" className="h-full w-full object-cover" /> : currentUser.fullName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('')}</span><div><h2 className="text-lg font-extrabold text-slate-900">{lang === 'bn' ? 'প্রোফাইল তথ্য' : 'Profile Info'}</h2><p className="mt-0.5 text-xs text-slate-500">{currentUser.fullName} · {roleLabel}</p></div></div><button type="button" onClick={() => setProfileInfoOpen(false)} aria-label={lang === 'bn' ? 'প্রোফাইল বন্ধ করুন' : 'Close profile'} title={lang === 'bn' ? 'বন্ধ করুন (Esc)' : 'Close (Esc)'} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"><X size={20} strokeWidth={2.5} /></button></div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
          <div className="mb-5 grid gap-3 rounded-2xl border border-slate-100 bg-white p-4 sm:grid-cols-2"><div><p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400">{lang === 'bn' ? 'পূর্ণ নাম' : 'Full name'}</p><p className="mt-1 text-sm font-bold text-slate-800">{currentUser.fullName}</p></div><div><p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400">{lang === 'bn' ? 'যোগাযোগ' : 'Contact'}</p><p className="mt-1 break-words text-sm font-bold text-slate-800">{currentUser.contact}</p></div><div><p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400">{lang === 'bn' ? 'ভূমিকা' : 'Role'}</p><p className="mt-1 text-sm font-bold text-slate-800">{roleLabel}</p></div><div><p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400">{lang === 'bn' ? 'নিবন্ধিত অবস্থান' : 'Registered location'}</p><p className="mt-1 text-sm font-bold text-slate-800">{currentUser.location?.address || (lang === 'bn' ? 'উল্লেখ করা হয়নি' : 'Not provided')}</p></div></div>
          <div className="rounded-2xl border border-slate-100 bg-white p-4 sm:p-5"><CertificateSection user={currentUser} lang={lang} onToast={onToast} /></div>
        </div>
      </>}
    </Modal>
  </header>;
}
export default function App() {
  const [lang, setLang] = useState<Language>('bn');
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [online, setOnline] = useState(true);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [diagnosis, setDiagnosis] = useState<DiagnosisKey>('potato');
  const [land, setLand] = useState(1);
  const [filename, setFilename] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [medicineLoaded, setMedicineLoaded] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState('Mancozeb 75% WP');
  const [voucherActive, setVoucherActive] = useState(false);
  const [redeemVoucher, setRedeemVoucher] = useState(false);
  const [marketSubTab, setMarketSubTab] = useState<MarketSubTab>('sell');
  const [toastMessage, setToastMessage] = useState('');
  const [authView, setAuthView] = useState<AuthMode | null>(null);
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);

  const showToast = (message: string) => setToastMessage(message);
  useEffect(() => { setCurrentUser(getCurrentSessionUser()); }, []);
  useEffect(() => { setImageFile(null); setFilename(null); }, [currentUser?.id]);
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 3600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);
  const navigate = (tab: TabKey) => { setAuthView(null); setActiveTab(tab); setAudioPlaying(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const handleLogout = () => { signOut(); setCurrentUser(null); setAuthView(null); showToast(lang === 'bn' ? 'আপনি লগ আউট করেছেন।' : 'You have been logged out.'); };
  const handleAuthSuccess = (user: SessionUser) => { setCurrentUser(user); setAuthView(null); setActiveTab('home'); setAudioPlaying(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const handleDemo = () => {
    setDiagnosis('potato'); setLand(1); setMedicineLoaded(true); setSelectedMedicine('Mancozeb 75% WP'); setVoucherActive(false); setRedeemVoucher(true); setOnline(true); setFilename(null); setImageFile(null); setMarketSubTab('buy');
    showToast(lang === 'bn' ? 'ডেমো তথ্য পূরণ হয়েছে: আলুর লেট ব্লাইট, ১ বিঘা, ৳৫,০০০ ক্রেডিট।' : 'Demo data loaded: potato late blight, 1 bigha and ৳5,000 credit.');
  };
  const handleUpload = (file: File | null) => {
    setImageFile(file); setFilename(file?.name ?? null);
    if (file) showToast(lang === 'bn' ? 'ছবি শুধু এই ডিভাইসে যোগ হয়েছে।' : 'Photo added locally on this device only.');
  };
  const handleBuyWithCredit = (productName: string) => {
    setSelectedMedicine(productName); setMedicineLoaded(true); setActiveTab('credit'); setAudioPlaying(false); window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(lang === 'bn' ? `${productName} ডেমো ইনপুট ক্রেডিটে যোগ হয়েছে।` : `${productName} added to the demo input credit.`);
  };
  const handleActivateVoucher = () => { setVoucherActive(true); showToast(lang === 'bn' ? 'ডিজিটাল ভাউচার #KB-VCH-892 তৈরি হয়েছে।' : 'Digital voucher #KB-VCH-892 generated.'); };

  return <div className="min-h-screen bg-[#f8fafc] text-slate-800">
    <div className="min-h-screen">
      <Topbar onToast={showToast} activeTab={activeTab} lang={lang} onChangeLang={setLang} online={online} currentUser={currentUser} onOpenAuth={setAuthView} onLogout={handleLogout} onToggleOnline={() => { setOnline((old) => !old); showToast(lang === 'bn' ? (online ? 'অফলাইন সিমুলেশন চালু হয়েছে। পরিবর্তন স্থানীয়ভাবে থাকবে।' : 'অনলাইন সিঙ্ক সিমুলেশন চালু হয়েছে।') : (online ? 'Offline simulation enabled. Changes stay local.' : 'Online sync simulation enabled.')); }} onDemo={handleDemo} onNavigate={navigate} />
      <main className="mx-auto max-w-[1440px] px-4 pb-10 pt-5 sm:px-6 sm:pt-7 lg:px-8">
        {authView ? <AuthPage lang={lang} initialMode={authView} onSuccess={handleAuthSuccess} onCancel={() => setAuthView(null)} onToast={showToast} /> : <>
          {activeTab === 'home' && <HomePage lang={lang} onNavigate={navigate} online={online} onToast={showToast} />}
          {activeTab === 'doctor' && <DoctorPage lang={lang} diagnosis={diagnosis} onDiagnosis={setDiagnosis} land={land} onLandChange={setLand} filename={filename} imageFile={imageFile} onFile={handleUpload} profileId={currentUser?.id ?? 'guest'} profileLocation={currentUser?.location} audioPlaying={audioPlaying} onAudio={() => setAudioPlaying((old) => !old)} onBuyWithCredit={handleBuyWithCredit} />}
          {activeTab === 'credit' && <CreditPage lang={lang} medicineName={selectedMedicine} medicineLoaded={medicineLoaded} onIncludeMedicine={() => { setMedicineLoaded(true); showToast(lang === 'bn' ? `${selectedMedicine} ভাউচারে যোগ হয়েছে।` : `${selectedMedicine} added to voucher.`); }} voucherActive={voucherActive} onActivate={handleActivateVoucher} onToast={showToast} currentUser={currentUser} onOpenAuth={() => setAuthView('login')} />}
          {activeTab === 'market' && <MarketPage lang={lang} currentUser={currentUser} redeemVoucher={redeemVoucher} onRedeemChange={setRedeemVoucher} voucherActive={voucherActive} onToast={showToast} subTab={marketSubTab} onSubTabChange={setMarketSubTab} onOpenAuth={() => setAuthView('login')} />}
          {activeTab === 'quality' && <QualityPage lang={lang} currentUser={currentUser} onToast={showToast} onOpenAuth={() => setAuthView('login')} />}
        </>}
        <footer className="mt-8 flex flex-col gap-2 border-t border-slate-200/70 pt-5 text-[10px] leading-5 text-slate-400 sm:flex-row sm:items-center sm:justify-between"><p>KrishiBondhu / কৃষিবন্ধু <span className="mx-1">·</span> {lang === 'bn' ? 'বাংলাদেশের কৃষকের জন্য ডিজিটাল সহায়তা' : 'Connected support for Bangladesh smallholder farmers'}</p><p>{lang === 'bn' ? 'প্রোটোটাইপ: মূল্য, রোগ নির্ণয়, স্কোর ও ভাউচার সবই সিমুলেটেড।' : 'Prototype only: prices, diagnosis, score and vouchers are simulated.'}</p></footer>
      </main>
    </div>
    {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage('')} />}
  </div>;
}
