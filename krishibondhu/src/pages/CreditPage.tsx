import { BadgeCheck, Banknote, CalendarClock, CheckCircle2, CircleDollarSign, CreditCard, ChevronDown, LockKeyhole, ShieldCheck, Sprout, Wallet } from 'lucide-react';
import type { Language } from '../types';
import type { SessionUser } from '../lib/auth';
import { t } from '../lib/i18n';
import ProgressBar from '../components/ProgressBar';
import { Card, PrimaryButton, SmallTag } from '../components/ui';
import AgriculturalLoan from '../components/credit/AgriculturalLoan';

function QrDemo() {
  const blocks = Array.from({ length: 225 }, (_, index) => {
    const row = Math.floor(index / 15); const col = index % 15;
    const inFinder = (r: number, c: number, top: number, left: number) => r >= top && r < top + 5 && c >= left && c < left + 5;
    const finderFill = (r: number, c: number, top: number, left: number) => {
      const rr = r - top; const cc = c - left;
      return rr === 0 || rr === 4 || cc === 0 || cc === 4 || (rr >= 2 && rr <= 2 && cc >= 2 && cc <= 2);
    };
    const finder = inFinder(row, col, 0, 0) || inFinder(row, col, 0, 10) || inFinder(row, col, 10, 0);
    const finderBlack = (inFinder(row, col, 0, 0) && finderFill(row, col, 0, 0)) || (inFinder(row, col, 0, 10) && finderFill(row, col, 0, 10)) || (inFinder(row, col, 10, 0) && finderFill(row, col, 10, 0));
    const randomDark = ((row * 7 + col * 11 + row * col) % 5 === 0) || ((row + col) % 7 === 0);
    return <span key={index} className={`aspect-square rounded-[1px] ${finder ? (finderBlack ? 'bg-emerald-950' : 'bg-white') : randomDark ? 'bg-emerald-950' : 'bg-white'}`} />;
  });
  return <div className="grid w-32 gap-[2px] rounded-lg border border-emerald-100 bg-white p-2" style={{ gridTemplateColumns: 'repeat(15, minmax(0, 1fr))' }} aria-label="Decorative demo voucher QR code">{blocks}</div>;
}

export default function CreditPage({ lang, medicineName, medicineLoaded, onIncludeMedicine, voucherActive, onActivate, onToast, currentUser, onOpenAuth }: { lang: Language; medicineName: string; medicineLoaded: boolean; onIncludeMedicine: () => void; voucherActive: boolean; onActivate: () => void; onToast: (message: string) => void; currentUser: SessionUser | null; onOpenAuth: () => void }) {
  const score = 740;
  return <div className="space-y-6 animate-float-in">
    <AgriculturalLoan key={currentUser?.id ?? 'guest'} lang={lang} currentUser={currentUser} onOpenAuth={onOpenAuth} />
    <details className="group rounded-2xl border border-slate-200 bg-white shadow-sm">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 sm:p-5"><div><h3 className="text-sm font-extrabold text-slate-900">{lang === 'bn' ? 'আগের ইনপুট ভাউচার ও কৃষি স্কোর ডেমো' : 'Existing input voucher & farm score demo'}</h3><p className="mt-1 text-xs text-slate-500">{lang === 'bn' ? 'আগের ভাউচার ও ব্যাখ্যাযোগ্য কৃষি-স্কোর সুবিধা এখানেও রাখা হয়েছে।' : 'The previous voucher and explainable farm-score tools remain available here.'}</p></div><ChevronDown size={17} className="shrink-0 text-slate-500 transition group-open:rotate-180" /></summary>
    <div className="grid gap-5 xl:grid-cols-[1.05fr_.95fr]">
      <div className="space-y-5">
        <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 p-5 text-white shadow-lift sm:p-6">
          <div className="absolute -right-8 -top-12 h-44 w-44 rounded-full border border-white/10" /><div className="absolute -right-1 -top-5 h-32 w-32 rounded-full border border-white/10" />
          <div className="relative z-10 flex items-start justify-between gap-3"><div><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-emerald-100"><Wallet size={14} /> KrishiBondhu Credit</div><p className="mt-4 text-sm font-medium text-emerald-100">{t(lang, 'preapproved')}</p><p className="mt-1 text-4xl font-extrabold tracking-tight">৳5,000</p><p className="mt-2 text-xs text-emerald-100/75">{lang === 'bn' ? 'যাচাইকৃত বীজ, সার ও ফসল সুরক্ষার উপকরণে' : 'For verified seeds, fertilizer and crop protection inputs'}</p></div><div className="grid h-12 w-12 place-items-center rounded-2xl border border-white/20 bg-white/10"><CircleDollarSign size={24} /></div></div>
          <div className="relative z-10 mt-6 flex flex-wrap items-center gap-2"><span className="inline-flex items-center gap-1.5 rounded-full bg-lime-300 px-3 py-1.5 text-xs font-extrabold text-emerald-950"><ShieldCheck size={14} /> {t(lang, 'noCollateral')}</span><span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white"><BadgeCheck size={14} /> Partner-backed demo</span></div>
          <div className="relative z-10 mt-5 border-t border-white/15 pt-4"><div className="flex items-center justify-between text-xs text-emerald-100"><span>{lang === 'bn' ? 'ব্যবহারযোগ্য সীমা' : 'Available credit'}</span><strong className="text-white">৳5,000 / ৳5,000</strong></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full w-full rounded-full bg-lime-300" /></div><p className="mt-2 text-[10px] text-emerald-100/70">{lang === 'bn' ? 'এই প্রোটোটাইপে কোনো বাস্তব ঋণ বিতরণ হয় না।' : 'No real funds are disbursed in this prototype.'}</p></div>
        </Card>
        <Card className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3"><div><h3 className="text-base font-extrabold text-slate-900">{t(lang, 'score')}</h3><p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">{t(lang, 'scoreHint')}</p></div><SmallTag tone="blue">WeGro-style</SmallTag></div>
          <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
            <div className="relative grid h-40 w-40 shrink-0 place-items-center rounded-full" style={{ background: 'conic-gradient(#15803d 0deg 313deg, #e5eee8 313deg 360deg)' }}>
              <div className="grid h-[126px] w-[126px] place-items-center rounded-full bg-white text-center shadow-inner"><div><div className="text-3xl font-extrabold tracking-tight text-emerald-900">{score}</div><div className="text-xs font-semibold text-slate-400">/ 850</div><div className="mt-1 text-[10px] font-extrabold uppercase tracking-wide text-emerald-700">Good standing</div></div></div>
            </div>
            <div className="w-full space-y-4">
              <ProgressBar label={t(lang, 'cashflow')} value={92} detail="92%" />
              <ProgressBar label={t(lang, 'yield')} value={85} color="bg-teal-500" detail="85%" />
              <ProgressBar label={t(lang, 'weatherRisk')} value={36} color="bg-amber-400" detail={t(lang, 'lowMedium')} />
            </div>
          </div>
          <div className="mt-5 flex gap-3 rounded-2xl bg-slate-50 p-4"><CalendarClock size={18} className="mt-0.5 shrink-0 text-emerald-800" /><p className="text-xs leading-5 text-slate-600">{lang === 'bn' ? 'স্কোরের প্রতিটি সংকেত ব্যাখ্যাযোগ্য। অনুমতির বাইরে ব্যক্তিগত লেনদেনের তথ্য দেখা হয় না; বাস্তব ঋণদাতার নীতি ও সম্মতি প্রয়োজন।' : 'Each score signal is designed to be explainable. A real lender would require explicit consent, a transparent policy and secure access to permitted data.'}</p></div>
        </Card>
      </div>
      <div className="space-y-5">
        <Card className="overflow-hidden">
          <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-4"><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-emerald-700">CLOSED-LOOP INPUT CREDIT</p><h3 className="mt-1 text-lg font-extrabold text-slate-900">{t(lang, 'voucher')}</h3></div><div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-emerald-800"><CreditCard size={20} /></div></div></div>
          <div className="p-5 sm:p-6">
            <div className="rounded-2xl border border-slate-100 bg-white p-4">
              <div className="flex items-start gap-3"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-lime-50 text-lime-800"><Sprout size={22} /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="font-extrabold text-slate-900">{medicineName}</p>{medicineLoaded && <SmallTag tone="green"><CheckCircle2 size={11} /> {lang === 'bn' ? 'ফসল ডাক্তারের কাছ থেকে' : 'From crop doctor'}</SmallTag>}</div><p className="mt-1 text-xs text-slate-500">{lang === 'bn' ? 'ডেমো উপকরণ · মূল্য ও স্থানীয় নিবন্ধন বিক্রেতার কাছে যাচাই করুন' : 'Demo input · confirm current price and local registration with the seller'}</p></div><p className="shrink-0 text-lg font-extrabold text-slate-900">৳650</p></div>
              <div className="my-4 h-px bg-slate-100" /><div className="space-y-3 text-sm"><div className="flex justify-between gap-3"><span className="text-slate-500">{lang === 'bn' ? 'উপকরণের মূল্য' : 'Input subtotal'}</span><span className="font-bold text-slate-800">৳650</span></div><div className="flex justify-between gap-3"><span className="text-slate-500">{t(lang, 'serviceFee')}</span><span className="font-bold text-slate-800">৳15</span></div><div className="flex justify-between gap-3 border-t border-dashed border-slate-200 pt-3"><span className="font-extrabold text-slate-900">{lang === 'bn' ? 'মোট ভাউচার মূল্য' : 'Total voucher value'}</span><span className="text-lg font-extrabold text-emerald-800">৳665</span></div></div>
            </div>
            <div className="mt-4 flex gap-3 rounded-2xl border border-sky-100 bg-sky-50/70 p-4"><Banknote size={19} className="mt-0.5 shrink-0 text-sky-800" /><div><p className="text-sm font-bold text-sky-950">{t(lang, 'deduction')}</p><p className="mt-1 text-xs leading-5 text-sky-900/75">{t(lang, 'deductionText')}</p></div></div>
            {!medicineLoaded && <button onClick={onIncludeMedicine} className="mt-4 w-full rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100">{t(lang, 'includeMedicine')}</button>}
            <PrimaryButton onClick={() => { if (!medicineLoaded) onIncludeMedicine(); onActivate(); }} className="mt-4 w-full" disabled={voucherActive}>{voucherActive ? <><CheckCircle2 size={16} /> {t(lang, 'activated')}</> : t(lang, 'activate')}</PrimaryButton>
          </div>
        </Card>
        {voucherActive ? <Card className="animate-float-in p-5 sm:p-6"><div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start"><QrDemo /><div className="min-w-0 flex-1"><SmallTag tone="green"><CheckCircle2 size={12} /> {t(lang, 'activated')}</SmallTag><h3 className="mt-2 text-xl font-extrabold text-slate-900">{t(lang, 'code')}</h3><p className="mt-1 text-lg font-extrabold tracking-wide text-emerald-800">#KB-VCH-892</p><p className="mt-2 text-xs leading-5 text-slate-500">{lang === 'bn' ? 'এই কোডটি শুধু লোকাল ডেমোর জন্য তৈরি।' : 'This code is generated locally for the prototype only.'}</p><p className="mt-2 text-[10px] font-bold text-amber-700">{t(lang, 'qrNote')}</p><button onClick={() => { navigator.clipboard?.writeText('#KB-VCH-892'); onToast(lang === 'bn' ? 'ভাউচার কোড কপি করা হয়েছে।' : 'Voucher code copied.'); }} className="mt-3 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">{lang === 'bn' ? 'কোড কপি করুন' : 'Copy voucher code'}</button></div></div></Card> : <Card className="p-5"><div className="flex items-start gap-3"><ShieldCheck size={20} className="mt-0.5 text-emerald-700" /><div><p className="font-extrabold text-slate-900">{lang === 'bn' ? 'পার্টনার যাচাই ও স্বচ্ছতা' : 'Partner checks & transparency'}</p><p className="mt-1 text-sm leading-5 text-slate-500">{lang === 'bn' ? 'ভাউচার শুধু অনুমোদিত ডিপোতে রিডিম হবে। ফি এবং পরিশোধের সময় আগে থেকেই দেখানো হয়।' : 'Vouchers are restricted to approved depots. Fees and repayment timing are shown before activation.'}</p></div></div></Card>}
      </div>
    </div>
    </details>
  </div>;
}
