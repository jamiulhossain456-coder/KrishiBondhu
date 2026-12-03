import { useState } from 'react';
import { BadgeCheck, Check, PackageOpen, ShieldCheck, ShoppingBag, Wallet } from 'lucide-react';
import type { Language, MarketSubTab } from '../types';
import type { SessionUser } from '../lib/auth';
import { t } from '../lib/i18n';
import { inputProducts } from '../data/mockData';
import { Card, SectionTitle, SmallTag, Toggle } from '../components/ui';
import CropMarketplace from '../components/market/CropMarketplace';
import AgriInputMarketplace from '../components/market/AgriInputMarketplace';

const marketCopy = {
  en: { inputs: 'Buy verified inputs', crops: 'Crop marketplace', basket: 'Your basket', subtotal: 'Basket subtotal', voucher: 'Input voucher', voucherOn: 'Redeem voucher at checkout', localDisclaimer: 'Demo catalog · Prices and availability are illustrative.' },
  bn: { inputs: 'যাচাইকৃত উপকরণ কিনুন', crops: 'ফসল বাজার', basket: 'আপনার ঝুড়ি', subtotal: 'ঝুড়ির মোট', voucher: 'ইনপুট ভাউচার', voucherOn: 'চেকআউটে ভাউচার ব্যবহার', localDisclaimer: 'ডেমো ক্যাটালগ · দাম ও প্রাপ্যতা উদাহরণমাত্র।' },
};

export default function MarketPage({ lang, currentUser, redeemVoucher, onRedeemChange, voucherActive, onToast, subTab, onSubTabChange, onOpenAuth }: {
  lang: Language;
  currentUser: SessionUser | null;
  redeemVoucher: boolean;
  onRedeemChange: (value: boolean) => void;
  voucherActive: boolean;
  onToast: (message: string) => void;
  subTab: MarketSubTab;
  onSubTabChange: (value: MarketSubTab) => void;
  onOpenAuth: () => void;
}) {
  const [basket, setBasket] = useState<string[]>([]);
  const c = marketCopy[lang];
  const toggleBasket = (id: string) => {
    setBasket((old) => old.includes(id) ? old.filter((item) => item !== id) : [...old, id]);
    const product = inputProducts.find((item) => item.id === id);
    onToast(lang === 'bn' ? `${product?.nameBn ?? 'উপকরণ'} ঝুড়ি আপডেট হয়েছে।` : `${product?.name ?? 'Input'} basket updated.`);
  };
  const subtotal = inputProducts.filter((product) => basket.includes(product.id)).reduce((sum, product) => sum + product.price, 0);

  return <div className="space-y-6 animate-float-in">
    <SectionTitle eyebrow="MARKETPLACE" title={t(lang, 'marketPageTitle')} subtitle={t(lang, 'marketPageSub')} action={<SmallTag tone="green"><ShieldCheck size={12} /> {lang === 'bn' ? 'কৃষক-ক্রেতা সরাসরি' : 'Farmer-to-buyer'}</SmallTag>} />

    <div className="inline-flex w-full rounded-2xl border border-slate-200 bg-slate-100 p-1 sm:w-auto">
      <button type="button" onClick={() => onSubTabChange('buy')} className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition sm:flex-none ${subTab === 'buy' ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}><PackageOpen size={16} />{c.inputs}</button>
      <button type="button" onClick={() => onSubTabChange('sell')} className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition sm:flex-none ${subTab === 'sell' ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}><ShoppingBag size={16} />{c.crops}</button>
    </div>

    {subTab === 'sell' ? <CropMarketplace lang={lang} user={currentUser} onOpenAuth={onOpenAuth} onToast={onToast} /> : <AgriInputMarketplace lang={lang} user={currentUser} />}
  </div>;
}
