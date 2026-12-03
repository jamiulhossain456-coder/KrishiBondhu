import { lazy, Suspense, useRef } from 'react';
import { ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight, Leaf, ShieldCheck, Sprout, WalletCards } from 'lucide-react';
import type { Language, TabKey } from '../types';
import { t } from '../lib/i18n';
import { marketPrices } from '../data/mockData';
import LiveWeatherWidget from '../components/weather/LiveWeatherWidget';
import SeasonalEarningsCard from '../components/home/SeasonalEarningsCard';
import { Card, PrimaryButton, SectionTitle, SmallTag } from '../components/ui';

const HeroPlanetCanvas = lazy(() => import('../components/3d/HeroPlanetCanvas'));
const MARKET_MARQUEE_DURATION_MS = 42_000;

export default function HomePage({ lang, onNavigate, online, onToast }: { lang: Language; onNavigate: (tab: TabKey) => void; online: boolean; onToast: (message: string) => void }) {
  const marketTrackRef = useRef<HTMLDivElement>(null);
  const marketViewportRef = useRef<HTMLDivElement>(null);

  const moveMarketTrack = (direction: -1 | 1) => {
    const track = marketTrackRef.current;
    const viewport = marketViewportRef.current;
    if (!track || !viewport) return;

    const group = track.firstElementChild;
    const animation = track.getAnimations()[0];
    if (animation) {
      const currentTime = Number(animation.currentTime ?? 0);
      const stepDuration = MARKET_MARQUEE_DURATION_MS / marketPrices.length;
      animation.currentTime = ((currentTime + direction * stepDuration) % MARKET_MARQUEE_DURATION_MS + MARKET_MARQUEE_DURATION_MS) % MARKET_MARQUEE_DURATION_MS;
      return;
    }

    if (group) {
      const stepWidth = group.getBoundingClientRect().width / marketPrices.length;
      viewport.scrollBy({ left: direction * stepWidth, behavior: 'auto' });
    }
  };

  const renderMarketCardSet = (isDuplicate: boolean) => (
    <div aria-hidden={isDuplicate || undefined} className={`flex shrink-0 gap-4 py-2 pr-4 ${isDuplicate ? 'market-price-duplicate' : ''}`}>
      {marketPrices.map((item) => <Card key={`${isDuplicate ? 'duplicate-' : ''}${item.id}`} className="w-[min(88vw,360px)] shrink-0 p-4 transition hover:-translate-y-0.5 hover:shadow-lift sm:p-5">
        <div className="flex items-start justify-between gap-2"><div><div className="text-sm font-extrabold text-slate-900">{lang === 'bn' ? item.nameBn : item.name}</div><div className="mt-1 text-xs text-slate-400">{item.region} <span className="mx-1">·</span> {lang === 'bn' ? 'আজকের দর' : 'Today'}</div></div><span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-extrabold text-emerald-700"><ArrowUpRight size={12} />+{item.delta}%</span></div>
        <div className="my-4 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-slate-50 p-3"><div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{t(lang, 'local')}</div><div className="mt-1 text-xl font-extrabold text-slate-700">৳{item.local}</div><div className="text-[10px] text-slate-400">{item.unit}</div></div>
          <div className="rounded-xl bg-emerald-50 p-3"><div className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">{t(lang, 'direct')}</div><div className="mt-1 text-xl font-extrabold text-emerald-800">৳{item.direct}</div><div className="text-[10px] text-emerald-700/70">{item.unit}</div></div>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800"><ArrowDownRight size={14} className="rotate-180" />{t(lang, 'extra')}</div>
      </Card>)}
    </div>
  );

  return <div className="space-y-6 animate-float-in">
    <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 px-5 py-6 text-white shadow-lift sm:px-7 sm:py-8">
      <div className="absolute -right-8 -top-8 h-44 w-44 rounded-full border border-white/10" /><div className="absolute -right-2 -top-2 h-32 w-32 rounded-full border border-white/10" />
      <div className="absolute bottom-0 right-12 opacity-[.09]"><Sprout size={150} strokeWidth={1} /></div>
      <div className="relative z-10 grid items-center gap-2 md:grid-cols-[1.2fr_.8fr] md:gap-0">
        <div className="max-w-xl">
          <div className="mb-3 flex flex-wrap items-center gap-2"><SmallTag tone="green"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{online ? t(lang, 'online') : t(lang, 'offline')}</SmallTag><SmallTag tone="slate"><ShieldCheck size={12} /> KrishiBondhu verified demo</SmallTag></div>
          <p className="text-sm font-medium text-emerald-100">{lang === 'bn' ? 'আসসালামু আলাইকুম, রহিম মিয়া — বগুড়া সদর' : `${t(lang, 'greeting')} — ${t(lang, 'location')}`}</p>
          <h1 className={`mt-2 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl ${lang === 'bn' ? 'font-bangla' : ''}`}>{t(lang, 'homeTitle')}</h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-emerald-100/90">{t(lang, 'homeSub')}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3"><button onClick={() => onNavigate('doctor')} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-extrabold text-emerald-900 shadow transition hover:bg-emerald-50"><Leaf size={16} /> {t(lang, 'doctorAction')} <ArrowUpRight size={15} /></button><span className="text-xs font-medium text-emerald-100/80"><span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-lime-300" />{lang === 'bn' ? 'আজকের কাজের সারাংশ প্রস্তুত' : 'Today’s farm snapshot is ready'}</span></div>
        </div>
        <div className="mx-auto h-52 w-full max-w-[230px] sm:h-60 sm:max-w-[270px] md:h-72 md:max-w-none">
          <Suspense fallback={<div className="mx-auto aspect-square h-full rounded-full bg-gradient-to-br from-sky-400/80 via-cyan-700 to-slate-950/70 shadow-[0_0_50px_rgba(52,211,153,.22)]" />}>
            <HeroPlanetCanvas />
          </Suspense>
        </div>
      </div>
    </section>

    <section className="grid gap-5 xl:grid-cols-[1.35fr_.85fr]">
      <LiveWeatherWidget lang={lang} variant="full" />
      <SeasonalEarningsCard lang={lang} />
    </section>

    <section>
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[.2em] text-emerald-700">FASHOL-INSPIRED MARKET SIGNAL</p>
          <h2 className={`text-2xl font-extrabold tracking-tight text-emerald-950 sm:text-3xl ${lang === 'bn' ? 'font-bangla' : ''}`}>{t(lang, 'marketTitle')}</h2>
          <p className="mt-1 text-sm leading-5 text-slate-500">{t(lang, 'marketSub')}</p>
        </div>
        <div className="self-end sm:self-auto"><SmallTag tone="green"><span className="h-1.5 w-1.5 rounded-full bg-emerald-600" /> {lang === 'bn' ? '২০০ বাজার' : '200 markets'}</SmallTag></div>
      </div>
      <div className="market-price-carousel flex items-center gap-2">
        <button type="button" aria-label={lang === 'bn' ? 'আগের বাজারদর দেখুন' : 'Show previous market prices'} onClick={() => moveMarketTrack(-1)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-emerald-100 bg-white/95 text-emerald-800 shadow-sm transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <div
          ref={marketViewportRef}
          className="market-price-viewport relative min-w-0 flex-1"
          role="region"
          aria-label={lang === 'bn' ? 'স্থানীয় বাজার ও সরাসরি হাবের ফসলের দাম' : 'Crop prices at local markets and direct hubs'}
          tabIndex={0}
        >
          <div ref={marketTrackRef} className="market-price-track">
            {renderMarketCardSet(false)}
            {renderMarketCardSet(true)}
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#f8fafc] to-transparent sm:w-12" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#f8fafc] to-transparent sm:w-12" />
        </div>
        <button type="button" aria-label={lang === 'bn' ? 'পরের বাজারদর দেখুন' : 'Show next market prices'} onClick={() => moveMarketTrack(1)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-emerald-100 bg-white/95 text-emerald-800 shadow-sm transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
      <p className="mt-3 text-[11px] leading-5 text-slate-400">{lang === 'bn' ? 'দামগুলো ডেমো উদাহরণ; বাজারে বিক্রির আগে ক্রেতা ও হাবের দর নিশ্চিত করুন।' : 'Illustrative demo prices, not a live feed. Confirm the buyer and hub price before accepting an order.'}</p>
    </section>

    <section>
      <SectionTitle eyebrow="THREE SERVICES · ONE ACCOUNT" title={t(lang, 'quickActions')} />
      <div className="grid gap-4 md:grid-cols-3">
        <button onClick={() => onNavigate('doctor')} className="group rounded-3xl border border-emerald-100 bg-white p-5 text-left shadow-soft transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lift">
          <div className="flex items-start justify-between"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-800"><Leaf size={24} /></span><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold text-emerald-700">{lang === 'bn' ? 'স্থানীয় ডেমো' : 'LOCAL DEMO'}</span></div><h3 className="mt-4 text-base font-extrabold text-slate-900">{t(lang, 'doctorAction')}</h3><p className="mt-1 text-sm leading-5 text-slate-500">{t(lang, 'doctorDesc')}</p><div className="mt-4 flex items-center justify-between text-sm font-bold text-emerald-800"><span>{lang === 'bn' ? 'ছবি দিয়ে শুরু করুন' : 'Start with a photo'}</span><ArrowUpRight size={17} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></div>
        </button>
        <button onClick={() => onNavigate('credit')} className="group rounded-3xl border border-slate-100 bg-white p-5 text-left shadow-soft transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lift">
          <div className="flex items-start justify-between"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime-50 text-lime-800"><WalletCards size={24} /></span><SmallTag tone="green">৳5,000</SmallTag></div><h3 className="mt-4 text-base font-extrabold text-slate-900">{t(lang, 'creditAction')}</h3><p className="mt-1 text-sm leading-5 text-slate-500">{t(lang, 'creditDesc')}</p><div className="mt-4 flex items-center justify-between text-sm font-bold text-emerald-800"><span>{lang === 'bn' ? 'যোগ্যতা দেখুন' : 'View your eligibility'}</span><ArrowUpRight size={17} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></div>
        </button>
        <button onClick={() => onNavigate('market')} className="group rounded-3xl border border-slate-100 bg-white p-5 text-left shadow-soft transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lift">
          <div className="flex items-start justify-between"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-50 text-sky-800"><Sprout size={24} /></span><SmallTag tone="blue">B2B</SmallTag></div><h3 className="mt-4 text-base font-extrabold text-slate-900">{t(lang, 'marketAction')}</h3><p className="mt-1 text-sm leading-5 text-slate-500">{t(lang, 'marketDesc')}</p><div className="mt-4 flex items-center justify-between text-sm font-bold text-emerald-800"><span>{lang === 'bn' ? 'বাজার খুলুন' : 'Open marketplace'}</span><ArrowUpRight size={17} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></div>
        </button>
      </div>
    </section>

    <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-800"><ShieldCheck size={22} /></div><div><p className="font-extrabold text-slate-900">{lang === 'bn' ? 'আপনার কৃষি পরিচিতি যাচাইকৃত' : 'Your farmer profile is verified'}</p><p className="mt-1 text-xs text-slate-500">{lang === 'bn' ? 'বগুড়া সদর · ১.৮ বিঘা আলু · মৌসুম ২০২৬' : 'Bogura Sadar · 1.8 bigha potato · 2026 season'}</p></div></div>
      <button onClick={() => onToast(lang === 'bn' ? 'প্রোফাইলের ডেমো বিবরণ খোলা হয়েছে।' : 'Demo farmer profile details opened.')} className="self-start rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 sm:self-auto">{lang === 'bn' ? 'প্রোফাইল দেখুন' : 'View profile'}</button>
    </Card>
  </div>;
}
