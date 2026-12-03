import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ArrowLeft, ArrowUpRight, CheckCircle2, Eye, EyeOff, FileImage, FileUp, Fingerprint,
  Globe2, LocateFixed, LockKeyhole, MapPin, ShieldCheck, Sprout, UserRound,
  UsersRound, X,
} from 'lucide-react';
import {
  isValidContact, registerUser, signInWithDemoOtp, signInWithPassword,
} from '../lib/auth';
import type { FarmLocation, SessionUser, UserRole } from '../lib/auth';
import type { Language } from '../types';

type AuthMode = 'login' | 'register';
type LoginMethod = 'password' | 'otp';

const copy = {
  en: {
    brand: 'KrishiBondhu', bangla: 'কৃষিবন্ধু', title: 'Good to see you', loginSubtitle: 'Sign in to continue your connected farming journey.', registerTitle: 'Grow with KrishiBondhu', registerSubtitle: 'Create your account for crop care, fair markets and digital input credit.',
    login: 'Log In', signup: 'Sign Up', fullName: 'Full name', contact: 'Email or mobile number', password: 'Password', confirmPassword: 'Confirm password', role: 'How will you use KrishiBondhu?', farmer: 'Farmer', farmerDesc: 'Manage a farm, crop care and input credit', visitor: 'Visitor', visitorDesc: 'Browse the marketplace and explore services',
    location: 'Farm location', address: 'Farm address or village / union', latitude: 'Latitude', longitude: 'Longitude', useGps: 'Select current location', maps: 'Pick on Google Maps', importLocation: 'Import location file', importLocationHelp: 'Import a .json or .txt file with address and/or coordinates.', locationHelp: 'Allow location access when your browser asks. You can also enter an address or coordinates manually.', mapHelp: 'Google Maps opens separately. Without a Maps API key, copy the address or coordinates back into these fields.', profilePhoto: 'Profile photo (optional)', uploadPhoto: 'Upload photo', photoHelp: 'A small image works best. Your photo is stored locally in this demo.', createAccount: 'Create account', signingIn: 'Signing in…', creating: 'Creating account…', continue: 'Continue as visitor', back: 'Back to dashboard', divider: 'or', chooseMethod: 'Choose sign-in method', otp: 'One-time password (OTP)', otpHint: 'Demo OTP: 123456 · Simulated only; no SMS or email will be sent.', showPassword: 'Show password', hidePassword: 'Hide password', switchPrompt: 'Already have an account?', switchRegister: 'Create one', switchLogin: 'Log in instead', gpsWorking: 'Finding your location…', gpsSuccess: 'GPS coordinates captured. Please check the address and coordinates.', gpsUnavailable: 'Location access is unavailable. Enter your address or coordinates manually.', locationCaptured: 'Location captured', demo: 'Local demo authentication', demoHint: 'Accounts and sessions stay in this browser. Do not use a real or reused password.', passwordRules: 'Use at least 8 characters.', mismatch: 'Passwords do not match.', invalidContact: 'Enter a valid email address or mobile number.', loginFailed: 'No account found for that contact, or the password is incorrect.', accountNotFound: 'No account found for that contact. Please register first.', duplicateAccount: 'An account with this email or phone number already exists. Please sign in instead.', otpIncorrect: 'The demo OTP is incorrect. Use 123456.', storageUnavailable: 'Browser storage is full or unavailable. Try a smaller profile photo.', cryptoUnavailable: 'Secure browser cryptography is unavailable. Open the app on localhost or HTTPS.', required: 'Please complete the required fields.', locationRequired: 'Farmers must provide an address or both latitude and longitude.', coordinatesInvalid: 'Enter a valid latitude (−90 to 90) and longitude (−180 to 180).', photoInvalid: 'Choose an image file smaller than 8 MB.', photoFailed: 'Could not read that photo. Try another image.', loadingPhoto: 'Preparing photo…', terms: 'By continuing, you agree that this prototype stores your demo profile in this browser.', close: 'Close authentication',
  },
  bn: {
    brand: 'কৃষিবন্ধু', bangla: 'KrishiBondhu', title: 'আবার আপনাকে স্বাগতম', loginSubtitle: 'আপনার কৃষিসেবাগুলো ব্যবহার করতে সাইন ইন করুন।', registerTitle: 'কৃষিবন্ধুর সঙ্গে এগিয়ে চলুন', registerSubtitle: 'ফসলের যত্ন, ন্যায্য বাজার ও ডিজিটাল কৃষি ঋণের জন্য অ্যাকাউন্ট তৈরি করুন।',
    login: 'লগ ইন', signup: 'নিবন্ধন', fullName: 'পুরো নাম', contact: 'ইমেইল বা মোবাইল নম্বর', password: 'পাসওয়ার্ড', confirmPassword: 'পাসওয়ার্ড নিশ্চিত করুন', role: 'কীভাবে কৃষিবন্ধু ব্যবহার করবেন?', farmer: 'কৃষক', farmerDesc: 'খামার, ফসলের যত্ন ও কৃষি ঋণ পরিচালনা', visitor: 'দর্শনার্থী', visitorDesc: 'বাজার দেখুন ও সেবাগুলো ঘুরে দেখুন',
    location: 'খামারের অবস্থান', address: 'খামারের ঠিকানা / গ্রাম / ইউনিয়ন', latitude: 'অক্ষাংশ (Latitude)', longitude: 'দ্রাঘিমাংশ (Longitude)', useGps: 'বর্তমান অবস্থান নিন', maps: 'Google Maps-এ দেখুন', importLocation: 'লোকেশন ফাইল ইমপোর্ট', importLocationHelp: 'ঠিকানা ও স্থানাঙ্কসহ .json বা .txt ফাইল দিন।', locationHelp: 'ব্রাউজার অবস্থানের অনুমতি চাইলে Allow দিন। চাইলে ঠিকানা বা স্থানাঙ্ক নিজে লিখতে পারেন।', mapHelp: 'Google Maps আলাদা ট্যাবে খুলবে। API key না থাকায় ঠিকানা বা স্থানাঙ্ক এখানে কপি করে দিন।', profilePhoto: 'প্রোফাইল ছবি (ঐচ্ছিক)', uploadPhoto: 'ছবি আপলোড', photoHelp: 'ছোট ছবি ব্যবহার করুন। ডেমোতে ছবি ব্রাউজারেই সংরক্ষিত থাকে।', createAccount: 'অ্যাকাউন্ট তৈরি করুন', signingIn: 'সাইন ইন হচ্ছে…', creating: 'অ্যাকাউন্ট তৈরি হচ্ছে…', continue: 'দর্শনার্থী হিসেবে চালিয়ে যান', back: 'ড্যাশবোর্ডে ফিরুন', divider: 'অথবা', chooseMethod: 'সাইন ইন পদ্ধতি বেছে নিন', otp: 'একবারের পাসকোড (OTP)', otpHint: 'ডেমো OTP: 123456 · শুধু সিমুলেশন; SMS বা ইমেইল পাঠানো হবে না।', showPassword: 'পাসওয়ার্ড দেখুন', hidePassword: 'পাসওয়ার্ড লুকান', switchPrompt: 'আগে থেকেই অ্যাকাউন্ট আছে?', switchRegister: 'নিবন্ধন করুন', switchLogin: 'লগ ইন করুন', gpsWorking: 'অবস্থান খোঁজা হচ্ছে…', gpsSuccess: 'GPS স্থানাঙ্ক পাওয়া গেছে। ঠিকানা ও স্থানাঙ্ক যাচাই করুন।', gpsUnavailable: 'অবস্থান পাওয়া যায়নি। ঠিকানা বা স্থানাঙ্ক নিজে লিখুন।', locationCaptured: 'অবস্থান নেওয়া হয়েছে', demo: 'লোকাল ডেমো অথেনটিকেশন', demoHint: 'অ্যাকাউন্ট ও সেশন এই ব্রাউজারে থাকবে। আসল বা অন্য জায়গায় ব্যবহার করা পাসওয়ার্ড দেবেন না।', passwordRules: 'কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড দিন।', mismatch: 'দুটি পাসওয়ার্ড মিলছে না।', invalidContact: 'সঠিক ইমেইল বা মোবাইল নম্বর দিন।', loginFailed: 'যোগাযোগের তথ্য বা পাসওয়ার্ড সঠিক নয়।', accountNotFound: 'এই যোগাযোগের তথ্যের কোনো অ্যাকাউন্ট নেই। আগে নিবন্ধন করুন।', duplicateAccount: 'এই ইমেইল বা নম্বরে অ্যাকাউন্ট আছে। লগ ইন করুন।', otpIncorrect: 'ডেমো OTP সঠিক নয়। 123456 ব্যবহার করুন।', storageUnavailable: 'ব্রাউজারের স্টোরেজ পূর্ণ বা অনুপলব্ধ। ছোট ছবি ব্যবহার করে আবার চেষ্টা করুন।', cryptoUnavailable: 'নিরাপদ ব্রাউজার ক্রিপ্টোগ্রাফি পাওয়া যায়নি। localhost বা HTTPS-এ খুলুন।', required: 'প্রয়োজনীয় তথ্য পূরণ করুন।', locationRequired: 'কৃষকদের ঠিকানা অথবা অক্ষাংশ ও দ্রাঘিমাংশ দিতে হবে।', coordinatesInvalid: 'সঠিক অক্ষাংশ (−90 থেকে 90) ও দ্রাঘিমাংশ (−180 থেকে 180) দিন।', photoInvalid: '৮ MB-এর কম আকারের ছবি নির্বাচন করুন।', photoFailed: 'ছবিটি পড়া যায়নি। অন্য ছবি ব্যবহার করুন।', loadingPhoto: 'ছবি প্রস্তুত হচ্ছে…', terms: 'চালিয়ে গেলে বুঝবেন যে ডেমো প্রোফাইল এই ব্রাউজারে সংরক্ষিত হবে।', close: 'অথেনটিকেশন বন্ধ করুন',
  },
} as const;

type Copy = typeof copy.en;
type CopyKey = keyof Copy;

function translatedError(message: string, lang: Language, labels: Copy): string {
  if (lang === 'en') return message;
  const known: [string, CopyKey][] = [
    ['full name', 'required'], ['valid email address or mobile number', 'invalidContact'], ['at least 8 characters', 'passwordRules'],
    ['Farmers must provide an address', 'locationRequired'], ['already exists', 'duplicateAccount'],
    ['No account found for that contact, or the password is incorrect', 'loginFailed'], ['No account found for that contact. Please register first', 'accountNotFound'],
    ['demo OTP is incorrect', 'otpIncorrect'], ['Browser storage is full', 'storageUnavailable'], ['Secure browser cryptography is unavailable', 'cryptoUnavailable'],
  ];
  const found = known.find(([part]) => message.toLowerCase().includes(part.toLowerCase()));
  return found ? labels[found[1]] : message;
}

function initials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('') || 'KB';
}

async function compressProfilePhoto(file: File): Promise<string> {
  if (!file.type.startsWith('image/') || file.size > 8 * 1024 * 1024) {
    throw new Error('invalid-photo');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('photo-read-failed'));
      image.src = objectUrl;
    });
    const maxDimension = 320;
    const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('photo-read-failed');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.74);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export default function AuthPage({
  lang, initialMode, onSuccess, onCancel, onToast,
}: {
  lang: Language;
  initialMode: AuthMode;
  onSuccess: (user: SessionUser) => void;
  onCancel: () => void;
  onToast: (message: string) => void;
}) {
  const c = copy[lang] as unknown as Copy;
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [method, setMethod] = useState<LoginMethod>('password');
  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('farmer');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [gpsMessage, setGpsMessage] = useState('');
  const [photoBusy, setPhotoBusy] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);
  const locationFileInput = useRef<HTMLInputElement>(null);

  useEffect(() => { setMode(initialMode); setError(''); }, [initialMode]);

  const changeMode = (next: AuthMode) => {
    setMode(next);
    setError('');
    setPassword('');
    setConfirmPassword('');
  };

  const getCurrentLocation = () => {
    setGpsMessage('');
    if (!navigator.geolocation) {
      setGpsMessage(c.gpsUnavailable);
      return;
    }
    setGpsMessage(c.gpsWorking);
    navigator.geolocation.getCurrentPosition((position) => {
      setLatitude(position.coords.latitude.toFixed(6));
      setLongitude(position.coords.longitude.toFixed(6));
      setAddress((current) => current.trim() || (lang === 'bn' ? 'GPS থেকে পাওয়া অবস্থান' : 'GPS-captured location'));
      setGpsMessage(c.gpsSuccess);
    }, () => setGpsMessage(c.gpsUnavailable), { enableHighAccuracy: true, timeout: 12_000, maximumAge: 60_000 });
  };

  const handlePhoto = async (file?: File) => {
    if (!file) return;
    setError('');
    setPhotoBusy(true);
    try {
      setProfileImage(await compressProfilePhoto(file));
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : '';
      setError(message === 'invalid-photo' ? c.photoInvalid : c.photoFailed);
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleLocationFile = async (file?: File) => {
    if (!file) return;
    setError('');
    try {
      if (file.size > 512 * 1024) throw new Error('location-file-invalid');
      const raw = await file.text();
      let values: Record<string, unknown> = {};
      try {
        const parsed: unknown = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) values = parsed as Record<string, unknown>;
      } catch {
        for (const line of raw.split(/\r?\n/)) {
          const match = line.match(/^\s*(address|location|latitude|lat|longitude|lng|lon)\s*[:=]\s*(.*?)\s*$/i);
          if (match) values[match[1].toLowerCase()] = match[2];
        }
        if (Object.keys(values).length === 0) {
          const pair = raw.trim().match(/^\s*(-?\d+(?:\.\d+)?)\s*[,;]\s*(-?\d+(?:\.\d+)?)\s*$/);
          if (pair) { values.latitude = pair[1]; values.longitude = pair[2]; }
        }
      }
      const importedAddress = values.address ?? values.formattedAddress ?? values.location;
      const importedLat = values.latitude ?? values.lat;
      const importedLng = values.longitude ?? values.lng ?? values.lon;
      const nextAddress = typeof importedAddress === 'string' ? importedAddress.trim() : '';
      const nextLat = importedLat === undefined ? '' : String(importedLat).trim();
      const nextLng = importedLng === undefined ? '' : String(importedLng).trim();
      if (!nextAddress && !(nextLat && nextLng)) throw new Error('location-file-invalid');
      setAddress(nextAddress || (lang === 'bn' ? 'ইমপোর্ট করা GPS অবস্থান' : 'Imported GPS location'));
      setLatitude(nextLat);
      setLongitude(nextLng);
      setGpsMessage(lang === 'bn' ? 'লোকেশন ফাইল থেকে তথ্য নেওয়া হয়েছে। সংরক্ষণের আগে যাচাই করুন।' : 'Location imported. Review the details before saving.');
    } catch {
      setError(lang === 'bn' ? 'ফাইলে ঠিকানা বা latitude/longitude পাওয়া যায়নি। .json বা .txt ফাইল পরীক্ষা করুন।' : 'No usable address or latitude/longitude found. Check the .json or .txt file format.');
    } finally {
      if (locationFileInput.current) locationFileInput.current.value = '';
    }
  };

  const validateFarmerLocation = (): FarmLocation | undefined => {
    if (role !== 'farmer') return undefined;
    const hasLat = latitude.trim() !== '';
    const hasLng = longitude.trim() !== '';
    if (hasLat !== hasLng) throw new Error(c.coordinatesInvalid);
    let parsedLatitude: number | undefined;
    let parsedLongitude: number | undefined;
    if (hasLat && hasLng) {
      parsedLatitude = Number(latitude);
      parsedLongitude = Number(longitude);
      if (!Number.isFinite(parsedLatitude) || parsedLatitude < -90 || parsedLatitude > 90 || !Number.isFinite(parsedLongitude) || parsedLongitude < -180 || parsedLongitude > 180) {
        throw new Error(c.coordinatesInvalid);
      }
    }
    if (!address.trim() && !(parsedLatitude !== undefined && parsedLongitude !== undefined)) throw new Error(c.locationRequired);
    return {
      address: address.trim() || (lang === 'bn' ? 'GPS অবস্থান' : 'GPS location'),
      ...(parsedLatitude !== undefined ? { latitude: parsedLatitude } : {}),
      ...(parsedLongitude !== undefined ? { longitude: parsedLongitude } : {}),
    };
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (!isValidContact(contact)) throw new Error(c.invalidContact);
      if (mode === 'login') {
        let user: SessionUser;
        if (method === 'password') {
          if (!password) throw new Error(c.required);
          user = await signInWithPassword(contact, password);
        } else {
          if (!/^\d{6}$/.test(password)) throw new Error(c.otpHint);
          user = signInWithDemoOtp(contact, password);
        }
        onSuccess(user);
        onToast(lang === 'bn' ? `স্বাগতম, ${user.fullName}!` : `Welcome back, ${user.fullName}!`);
        return;
      }

      if (fullName.trim().length < 2) throw new Error(c.required);
      if (password.length < 8) throw new Error(c.passwordRules);
      if (password !== confirmPassword) throw new Error(c.mismatch);
      const location = validateFarmerLocation();
      const user = await registerUser({
        fullName, contact, password, role, location, profileImage: profileImage || undefined,
      });
      onSuccess(user);
      onToast(lang === 'bn' ? 'আপনার অ্যাকাউন্ট তৈরি হয়েছে।' : 'Your account has been created.');
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : c.required;
      setError(translatedError(message, lang, c));
    } finally {
      setBusy(false);
    }
  };

  const googleMapsUrl = latitude.trim() && longitude.trim()
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${latitude},${longitude}`)}`
    : `https://www.google.com/maps/`;

  return <div className="mx-auto max-w-5xl py-2 sm:py-5">
    <div className="mb-4 flex items-center justify-between gap-3">
      <button type="button" onClick={onCancel} className="inline-flex items-center gap-2 rounded-xl px-2 py-2 text-sm font-bold text-slate-600 transition hover:bg-white hover:text-emerald-900"><ArrowLeft size={16} />{c.back}</button>
      <button type="button" onClick={onCancel} aria-label={c.close} className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white/80 text-slate-500 transition hover:text-slate-900"><X size={17} /></button>
    </div>

    <div className="grid overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_24px_90px_rgba(6,95,70,.09)] lg:grid-cols-[.82fr_1.18fr]">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-emerald-800 via-emerald-900 to-[#073c2e] p-8 text-white lg:flex lg:flex-col lg:justify-between xl:p-10">
        <div className="absolute -right-16 -top-14 h-64 w-64 rounded-full border border-white/10" />
        <div className="absolute -bottom-24 -left-12 h-72 w-72 rounded-full border border-white/10" />
        <div className="relative">
          <div className="flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/15"><Sprout size={27} /></span><span><span className="block text-lg font-extrabold">KrishiBondhu</span><span className="block text-xs font-semibold tracking-wide text-emerald-100">কৃষিবন্ধু · FARMER FIRST</span></span></div>
          <div className="mt-16"><span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-emerald-50"><ShieldCheck size={14} /> Crop care · Credit · Markets</span><h1 className="mt-5 max-w-sm text-3xl font-extrabold leading-tight tracking-tight xl:text-4xl">{mode === 'login' ? (lang === 'bn' ? 'আপনার কৃষিযাত্রা আবার শুরু হোক' : 'Your farm journey, all in one place.') : (lang === 'bn' ? 'কৃষিসেবার নতুন যাত্রা শুরু করুন' : 'Better tools for every growing season.')}</h1><p className="mt-4 max-w-sm text-sm leading-6 text-emerald-100">{lang === 'bn' ? 'ফসলের যত্ন, স্বচ্ছ কৃষি ঋণ এবং সরাসরি বাজার—আপনার হাতেই।' : 'Crop guidance, transparent input credit and direct market access, connected around your farm.'}</p></div>
        </div>
        <div className="relative grid grid-cols-3 gap-2 border-t border-white/15 pt-5 text-xs"><div><p className="text-lg font-extrabold">01</p><p className="mt-1 text-emerald-100">{lang === 'bn' ? 'রোগ নির্ণয়' : 'Crop care'}</p></div><div><p className="text-lg font-extrabold">02</p><p className="mt-1 text-emerald-100">{lang === 'bn' ? 'কৃষি ঋণ' : 'Input credit'}</p></div><div><p className="text-lg font-extrabold">03</p><p className="mt-1 text-emerald-100">{lang === 'bn' ? 'সরাসরি বাজার' : 'Direct market'}</p></div></div>
      </aside>

      <section className="min-w-0 p-5 sm:p-8 lg:p-9 xl:p-10">
        <div className="mb-6 flex items-center gap-3 lg:hidden"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-900 text-white"><Sprout size={24} /></span><span><span className="block font-extrabold text-emerald-950">KrishiBondhu</span><span className="block text-xs font-bold text-emerald-700">কৃষিবন্ধু</span></span></div>
        <div className="mb-6"><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-emerald-700">{mode === 'login' ? 'WELCOME BACK' : 'CREATE YOUR ACCOUNT'}</p><h2 className={`mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl ${lang === 'bn' ? 'font-bangla' : ''}`}>{mode === 'login' ? c.title : c.registerTitle}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{mode === 'login' ? c.loginSubtitle : c.registerSubtitle}</p></div>

        <div className="mb-6 grid grid-cols-2 rounded-2xl bg-slate-100 p-1.5" role="tablist" aria-label="Authentication mode">
          <button type="button" role="tab" aria-selected={mode === 'login'} onClick={() => changeMode('login')} className={`rounded-xl px-4 py-2.5 text-sm font-extrabold transition ${mode === 'login' ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>{c.login}</button>
          <button type="button" role="tab" aria-selected={mode === 'register'} onClick={() => changeMode('register')} className={`rounded-xl px-4 py-2.5 text-sm font-extrabold transition ${mode === 'register' ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>{c.signup}</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {mode === 'register' && <div className="space-y-2"><label htmlFor="auth-full-name" className="block text-sm font-bold text-slate-700">{c.fullName}</label><div className="relative"><UserRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} /><input id="auth-full-name" autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder={lang === 'bn' ? 'আপনার পুরো নাম লিখুন' : 'Enter your full name'} className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50" /></div></div>}

          <div className="space-y-2"><label htmlFor="auth-contact" className="block text-sm font-bold text-slate-700">{c.contact}</label><div className="relative"><Globe2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} /><input id="auth-contact" autoComplete="username" inputMode="email" value={contact} onChange={(event) => setContact(event.target.value)} placeholder={lang === 'bn' ? 'নাম@ইমেইল.কম বা 01XXXXXXXXX' : 'name@email.com or +8801XXXXXXXXX'} className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50" /></div></div>

          {mode === 'login' && <div className="space-y-2"><p className="block text-sm font-bold text-slate-700">{c.chooseMethod}</p><div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1"><button type="button" onClick={() => { setMethod('password'); setPassword(''); setError(''); }} className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold transition ${method === 'password' ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-500'}`}><LockKeyhole size={15} />{c.password}</button><button type="button" onClick={() => { setMethod('otp'); setPassword(''); setError(''); }} className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold transition ${method === 'otp' ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-500'}`}><Fingerprint size={16} />OTP</button></div></div>}

          {(mode === 'register' || (mode === 'login' && method === 'password')) && <div className="space-y-2"><label htmlFor="auth-password" className="block text-sm font-bold text-slate-700">{c.password}</label><div className="relative"><LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} /><input id="auth-password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={mode === 'register' ? '••••••••' : (lang === 'bn' ? 'আপনার পাসওয়ার্ড দিন' : 'Enter your password')} className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50" /><button type="button" onClick={() => setShowPassword((old) => !old)} aria-label={showPassword ? c.hidePassword : c.showPassword} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-slate-700">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>{mode === 'register' && <p className="text-[11px] text-slate-400">{c.passwordRules}</p>}</div>}

          {mode === 'login' && method === 'otp' && <div className="space-y-2"><label htmlFor="auth-otp" className="block text-sm font-bold text-slate-700">{c.otp}</label><div className="relative"><Fingerprint className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} /><input id="auth-otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={password} onChange={(event) => setPassword(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="123456" className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm tracking-[.25em] outline-none transition placeholder:text-slate-300 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50" /></div><p className="rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs leading-5 text-amber-900">{c.otpHint}</p></div>}

          {mode === 'register' && <>
            <div className="space-y-2"><p className="block text-sm font-bold text-slate-700">{c.role}</p><div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setRole('farmer')} aria-pressed={role === 'farmer'} className={`rounded-2xl border p-3 text-left transition sm:p-4 ${role === 'farmer' ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-100' : 'border-slate-200 bg-white hover:border-emerald-200'}`}><span className={`mb-3 grid h-10 w-10 place-items-center rounded-xl ${role === 'farmer' ? 'bg-emerald-800 text-white' : 'bg-slate-100 text-slate-500'}`}><Sprout size={20} /></span><span className="block text-sm font-extrabold text-slate-800">{c.farmer}</span><span className="mt-1 block text-[11px] leading-4 text-slate-500">{c.farmerDesc}</span><span className={`mt-3 inline-flex h-4 w-4 items-center justify-center rounded-full border ${role === 'farmer' ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-slate-300'}`}>{role === 'farmer' && <CheckCircle2 size={12} />}</span></button>
              <button type="button" onClick={() => setRole('visitor')} aria-pressed={role === 'visitor'} className={`rounded-2xl border p-3 text-left transition sm:p-4 ${role === 'visitor' ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-100' : 'border-slate-200 bg-white hover:border-emerald-200'}`}><span className={`mb-3 grid h-10 w-10 place-items-center rounded-xl ${role === 'visitor' ? 'bg-emerald-800 text-white' : 'bg-slate-100 text-slate-500'}`}><UsersRound size={20} /></span><span className="block text-sm font-extrabold text-slate-800">{c.visitor}</span><span className="mt-1 block text-[11px] leading-4 text-slate-500">{c.visitorDesc}</span><span className={`mt-3 inline-flex h-4 w-4 items-center justify-center rounded-full border ${role === 'visitor' ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-slate-300'}`}>{role === 'visitor' && <CheckCircle2 size={12} />}</span></button>
            </div></div>

            <div className="space-y-2"><label htmlFor="auth-confirm-password" className="block text-sm font-bold text-slate-700">{c.confirmPassword}</label><div className="relative"><LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} /><input id="auth-confirm-password" autoComplete="new-password" type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="••••••••" className={`w-full rounded-xl border bg-white py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:ring-4 focus:ring-emerald-50 ${confirmPassword && confirmPassword !== password ? 'border-rose-300 focus:border-rose-400' : 'border-slate-200 focus:border-emerald-500'}`} />{confirmPassword && confirmPassword === password && <CheckCircle2 size={17} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-600" />}</div>{confirmPassword && confirmPassword !== password && <p className="text-xs font-semibold text-rose-600">{c.mismatch}</p>}</div>

            {role === 'farmer' && <div className="space-y-3 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
              <div className="flex items-start gap-2"><MapPin size={18} className="mt-0.5 shrink-0 text-emerald-800" /><div><p className="text-sm font-extrabold text-slate-800">{c.location} <span className="text-rose-500">*</span></p><p className="mt-1 text-xs leading-5 text-slate-500">{c.locationHelp}</p></div></div>
              <label htmlFor="auth-address" className="sr-only">{c.address}</label><textarea id="auth-address" value={address} onChange={(event) => setAddress(event.target.value)} rows={2} placeholder={c.address} className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50" />
              <div className="grid grid-cols-2 gap-2"><label className="min-w-0"><span className="mb-1 block text-xs font-bold text-slate-600">{c.latitude}</span><input inputMode="decimal" value={latitude} onChange={(event) => setLatitude(event.target.value)} placeholder="24.8465" className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500" /></label><label className="min-w-0"><span className="mb-1 block text-xs font-bold text-slate-600">{c.longitude}</span><input inputMode="decimal" value={longitude} onChange={(event) => setLongitude(event.target.value)} placeholder="89.3711" className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500" /></label></div>
              <input ref={locationFileInput} type="file" accept=".json,.txt,application/json,text/plain" onChange={(event) => handleLocationFile(event.target.files?.[0])} className="hidden" />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2"><button type="button" onClick={getCurrentLocation} className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-2.5 text-xs font-extrabold text-emerald-800 transition hover:bg-emerald-50"><LocateFixed size={15} />{c.useGps}</button><a href={googleMapsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-extrabold text-slate-700 transition hover:border-emerald-200 hover:text-emerald-800"><MapPin size={15} />{c.maps}</a><button type="button" onClick={() => locationFileInput.current?.click()} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-extrabold text-slate-700 transition hover:border-emerald-200 hover:text-emerald-800 sm:col-span-2"><FileUp size={15} />{c.importLocation}</button></div>
              <p className="text-[11px] leading-5 text-slate-500">{c.importLocationHelp}</p>
              {gpsMessage && <p role="status" className="text-xs leading-5 text-emerald-800">{gpsMessage}</p>}
              <p className="text-[11px] leading-5 text-slate-500">{c.mapHelp}</p>
            </div>}

            <div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-sm font-bold text-slate-700">{c.profilePhoto}</p><div className="mt-3 flex items-center gap-3"><div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-emerald-100 bg-emerald-50 text-lg font-extrabold text-emerald-800">{profileImage ? <img src={profileImage} alt="Profile preview" className="h-full w-full object-cover" /> : <UserRound size={26} />}</div><div className="min-w-0 flex-1"><input ref={photoInput} type="file" accept="image/*" onChange={(event) => handlePhoto(event.target.files?.[0])} className="hidden" /><button type="button" onClick={() => photoInput.current?.click()} disabled={photoBusy} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-extrabold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-800 disabled:opacity-60"><FileImage size={15} />{photoBusy ? c.loadingPhoto : c.uploadPhoto}</button><p className="mt-1.5 text-[11px] leading-4 text-slate-400">{c.photoHelp}</p></div>{profileImage && <button type="button" onClick={() => setProfileImage('')} aria-label="Remove profile photo" className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><X size={15} /></button>}</div></div>
          </>}

          {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-100 bg-rose-50 px-3.5 py-3 text-sm leading-5 text-rose-700"><X size={16} className="mt-0.5 shrink-0" /><span>{error}</span></div>}

          <button type="submit" disabled={busy || photoBusy} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-emerald-900/10 transition hover:bg-emerald-900 focus:outline-none focus:ring-4 focus:ring-emerald-100 disabled:cursor-wait disabled:opacity-60">{busy ? (mode === 'login' ? c.signingIn : c.creating) : (mode === 'login' ? (method === 'otp' ? (lang === 'bn' ? 'OTP যাচাই করুন' : 'Verify OTP') : c.login) : c.createAccount)}<ArrowUpRight size={17} /></button>
        </form>

        <div className="mt-5 flex flex-col items-center gap-2 text-center"><p className="text-[11px] leading-5 text-slate-400">{c.terms}</p><p className="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-400"><ShieldCheck size={13} />{c.demo}</p><p className="max-w-sm text-[10px] leading-4 text-slate-400">{c.demoHint}</p></div>
        <div className="mt-6 border-t border-slate-100 pt-4 text-center text-sm text-slate-500"><span>{mode === 'login' ? c.switchPrompt : (lang === 'bn' ? 'অ্যাকাউন্ট আছে?' : 'Already registered?')} </span><button type="button" onClick={() => changeMode(mode === 'login' ? 'register' : 'login')} className="font-extrabold text-emerald-800 hover:text-emerald-950">{mode === 'login' ? c.switchRegister : c.switchLogin}</button></div>
      </section>
    </div>
  </div>;
}
