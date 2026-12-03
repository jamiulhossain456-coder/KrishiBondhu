import { useEffect, useRef, useState } from 'react';
import { Activity, AlertTriangle, BookOpenCheck, CheckCircle2, Clock3, FlaskConical, Info, Leaf, RotateCw, ShieldAlert, Sparkles, Trash2 } from 'lucide-react';
import type { DiagnosisKey, Language } from '../types';
import {
  areaInBigha,
  areaInDecimals,
  cropTypes,
  diagnosisFromImageName,
  getDisease,
  HISTORY_STORAGE_KEY,
  localize,
  readDiagnosisHistory,
  type AreaUnit,
  type CropType,
  type DiagnosisHistoryEntry,
  WATER_LITRES_PER_BIGHA,
  writeDiagnosisHistory,
} from '../lib/cropDisease';
import type { FarmLocation } from '../lib/auth';
import { t } from '../lib/i18n';
import LeafDropzone from '../components/LeafDropzone';
import AudioButton from '../components/AudioButton';
import { Card, PrimaryButton, SectionTitle, SmallTag } from '../components/ui';
import TreatmentAdvice from '../components/doctor/TreatmentAdvice';
import AgroStoreOrderPanel from '../components/doctor/AgroStoreOrderPanel';
import { Modal } from '../components/ui/Modal';

type Props = {
  lang: Language;
  diagnosis: DiagnosisKey;
  onDiagnosis: (value: DiagnosisKey) => void;
  land: number;
  onLandChange: (value: number) => void;
  filename: string | null;
  imageFile: File | null;
  onFile: (file: File | null) => void;
  profileId: string;
  profileLocation?: FarmLocation;
  audioPlaying: boolean;
  onAudio: () => void;
  onBuyWithCredit: (productName: string) => void;
};

type ColorTone = { brown: number; yellow: number; dark: number };

const copy = {
  en: {
    cropType: 'Crop type', area: 'Affected land area', unit: 'Unit', decimal: 'Shotok / Shotangsho / Decimal', katha: 'Katha', bigha: 'Bigha', acre: 'Acre', hectare: 'Hectare',
    conversion: '1 Decimal = 435.6 sq ft · 1 Katha ≈ 1.65 Decimals · 1 Bigha = 33 Decimals · 1 Acre = 100 Decimals · 1 Hectare ≈ 247.11 Decimals', diagnosisButton: 'Run Disease Diagnosis',
    scanBusy: 'Scanning sample…', scanLabel: 'Local demo scan', noImage: 'A sample rule will be used unless you add a photo.', photoLocal: 'This image stays on this device; local filename and colour-tone rules only.',
    diagnosisResults: 'Section 1 · Disease information & infection intensity', sectionTwo: 'Section 2 · Cure, generated amount, prevention & how to apply', generateAmount: 'Generate Pesticide Amount for Land', amountUpdated: 'Amount and water volume update automatically when land area or unit changes.', noStoreOrder: 'This is a non-chemical management option, so there is no pesticide to order.',
    fieldDemo: 'Local rule-based demo · not a laboratory or AI diagnosis',
    identification: 'Disease identification', pathogen: 'Pathogen category', confidence: 'Demo match score',
    intensity: 'Infection intensity', mild: 'Low / Mild', moderate: 'Moderate', severe: 'High / Severe',
    infectedFoliage: 'Estimated affected foliage', visualEstimate: 'Rough local image-tone estimate; not a measured plant-area assessment.',
    urgency: 'Urgency', symptoms: 'Observed symptoms', triggers: 'Causes & environmental triggers',
    prevention: 'Crop-loss risk & prevention', cure: 'Cure, dosage & application', options: 'Suggested treatment options',
    totalWater: 'Estimated spray-water volume', perLitre: 'Illustrative dilution range', totalAmount: 'Calculated amount for this field',
    maximum: 'Calculated example ceiling', phi: 'Pre-harvest interval (PHI)', noPhi: 'No generic PHI — follow the exact product label.',
    steps: 'Application instructions', mix: '1. Mixing', timing: '2. Best spray time', coverage: '3. Coverage',
    repeat: '4. Repeat interval', ppe: '5. PPE & re-entry safety', harvest: '6. Harvest waiting period',
    alternative: 'Alternative suggested pesticides / treatments', save: 'Save diagnosis report', saved: 'Saved to recent scans',
    recent: 'Recent Crop Health Scans', noHistory: 'No saved diagnoses yet. Run a demo scan and save its report here.',
    restore: 'Open report', profile: 'Saved on this device for this profile', delete: 'Clear history',
    disclaimer: 'Safety notice: this prototype uses illustrative rule-based matches and example rates, not a validated diagnostic model or a registered Bangladesh label database. Do not mix or spray from these figures. Use a pesticide only when its exact local label lists this crop and disease; follow label rate, maximum applications, PPE, re-entry and PHI. Confirm diagnosis and treatment with a DAE/local extension officer.',
    capNote: 'Example calculation ceiling only — NOT a verified safe or registered maximum. The actual pack label always overrides this demo.',
    noSpray: 'No pesticide / spray amount is advised for this management option.',
    noChemicalCure: 'No curative pesticide is recommended for this condition.',
    historyError: 'Could not save history in this browser. Check storage availability and try again.',
    imageError: 'The photo could not be analyzed locally. The selected crop and filename rules were used instead.',
    matcher: 'Local filename + colour-tone heuristic', filenameOnly: 'Local filename rule only', confidenceNote: 'This score is illustrative, not model confidence.',
    dosageTitle: 'Safe-dosage planning calculator', dosageSub: 'Area-based arithmetic from example dilution rates; verify the exact product label first.',
    chooseTreatment: 'Treatment option', productType: 'Treatment type', organism: 'Likely pathogen',
    fieldTotal: 'Land area used', selectedFor: 'Selected treatment', noImageDetected: 'No photo uploaded; a selected sample rule is displayed.',
    buyInput: 'Open input credit (demo)', openHistory: 'Recent scans', visualGuide: 'Use a close, well-lit leaf photo; symptoms can overlap across diseases.',
    removeHistoryConfirm: 'Clear all locally saved crop-health scans?', cancel: 'Cancel', confirmClear: 'Clear history', autoMode: 'Auto-detect from image',
  },
  bn: {
    cropType: 'ফসলের ধরন', area: 'আক্রান্ত জমির পরিমাণ', unit: 'একক', decimal: 'শতক / শতাংশ / ডেসিমেল', katha: 'কাঠা', bigha: 'বিঘা', acre: 'একর', hectare: 'হেক্টর',
    conversion: '১ শতাংশ = ৪৩৫.৬ বর্গফুট · ১ কাঠা ≈ ১.৬৫ শতাংশ · ১ বিঘা = ৩৩ শতাংশ · ১ একর = ১০০ শতাংশ · ১ হেক্টর ≈ ২৪৭.১১ শতাংশ', diagnosisButton: 'ফসলের রোগ নির্ণয় করুন',
    scanBusy: 'ছবি পরীক্ষা হচ্ছে…', scanLabel: 'স্থানীয় ডেমো বিশ্লেষণ', noImage: 'ছবি না দিলে নমুনা নিয়ম দিয়ে ফল দেখানো হবে।', photoLocal: 'ছবিটি এই ডিভাইসেই থাকবে; শুধু স্থানীয় ফাইলের নাম ও রঙের নিয়ম ব্যবহার হবে।',
    diagnosisResults: 'সেকশন ১ · রোগের তথ্য ও সংক্রমণের তীব্রতা', sectionTwo: 'সেকশন ২ · প্রতিকার, হিসাব করা পরিমাণ, প্রতিরোধ ও প্রয়োগ', generateAmount: 'জমির জন্য কীটনাশকের পরিমাণ হিসাব করুন', amountUpdated: 'জমির পরিমাণ বা একক বদলালে পরিমাণ ও পানি স্বয়ংক্রিয়ভাবে আপডেট হবে।', noStoreOrder: 'এটি রাসায়নিকবিহীন ব্যবস্থাপনা; অর্ডার করার মতো কীটনাশক নেই।',
    fieldDemo: 'স্থানীয় নিয়মভিত্তিক ডেমো · পরীক্ষাগার বা AI নির্ণয় নয়',
    identification: 'রোগ শনাক্তকরণ', pathogen: 'রোগজীবাণুর ধরন', confidence: 'ডেমো মিলের স্কোর',
    intensity: 'সংক্রমণের তীব্রতা', mild: 'কম / মৃদু', moderate: 'মাঝারি', severe: 'উচ্চ / তীব্র',
    infectedFoliage: 'আক্রান্ত পাতার আনুমানিক অংশ', visualEstimate: 'ছবির রঙভিত্তিক মোটামুটি অনুমান; মাপা ক্ষেত্রফল নয়।',
    urgency: 'জরুরিতা', symptoms: 'দেখা লক্ষণ', triggers: 'কারণ ও পরিবেশগত প্রভাব',
    prevention: 'ফসলহানি ঝুঁকি ও প্রতিরোধ', cure: 'প্রতিকার, মাত্রা ও প্রয়োগ', options: 'প্রস্তাবিত ব্যবস্থাপনা',
    totalWater: 'আনুমানিক স্প্রের পানির পরিমাণ', perLitre: 'উদাহরণ মিশ্রণের মাত্রা', totalAmount: 'এই জমির জন্য হিসাব করা পরিমাণ',
    maximum: 'হিসাব করা উদাহরণ সর্বোচ্চ', phi: 'ফসল তোলার আগে বিরতি (PHI)', noPhi: 'সাধারণ PHI নেই — নির্দিষ্ট পণ্যের লেবেল মানুন।',
    steps: 'প্রয়োগের নির্দেশনা', mix: '১. মিশ্রণ', timing: '২. স্প্রের উপযুক্ত সময়', coverage: '৩. পাতায় প্রয়োগ',
    repeat: '৪. পুনঃপ্রয়োগের বিরতি', ppe: '৫. সুরক্ষা সরঞ্জাম ও পুনঃপ্রবেশ', harvest: '৬. ফসল তোলার অপেক্ষা',
    alternative: 'বিকল্প কীটনাশক / ব্যবস্থাপনা', save: 'রোগ নির্ণয়ের প্রতিবেদন সংরক্ষণ', saved: 'সাম্প্রতিক স্ক্যানে সংরক্ষিত',
    recent: 'সাম্প্রতিক ফসল স্বাস্থ্য স্ক্যান', noHistory: 'এখনও কোনো রোগ নির্ণয় সংরক্ষণ করা হয়নি। ডেমো চালিয়ে প্রতিবেদন সংরক্ষণ করুন।',
    restore: 'প্রতিবেদন খুলুন', profile: 'এই প্রোফাইলের জন্য এই ডিভাইসে সংরক্ষিত', delete: 'ইতিহাস মুছুন',
    disclaimer: 'নিরাপত্তা নোট: এই প্রোটোটাইপে উদাহরণভিত্তিক নিয়ম ও মাত্রা আছে; এটি যাচাইকৃত রোগ নির্ণয় বা বাংলাদেশের নিবন্ধিত পণ্যের লেবেল ডেটাবেস নয়। এই সংখ্যা দেখে মিশ্রণ বা স্প্রে করবেন না। নির্দিষ্ট স্থানীয় লেবেলে ফসল ও রোগ উল্লেখ থাকলেই পণ্য ব্যবহার করুন; মাত্রা, সর্বোচ্চ প্রয়োগ, PPE, পুনঃপ্রবেশ ও PHI মানুন। রোগ ও চিকিৎসা স্থানীয় কৃষি সম্প্রসারণ কর্মকর্তার সঙ্গে নিশ্চিত করুন।',
    capNote: 'শুধু উদাহরণ হিসাবের সীমা — যাচাইকৃত নিরাপদ বা নিবন্ধিত সর্বোচ্চ মাত্রা নয়। প্রকৃত প্যাকেটের লেবেলই চূড়ান্ত।',
    noSpray: 'এই ব্যবস্থাপনার জন্য কোনো কীটনাশক বা স্প্রে মাত্রা দেওয়া হয়নি।',
    noChemicalCure: 'এই অবস্থার জন্য নিরাময়কারী কীটনাশক সুপারিশ করা হয় না।',
    historyError: 'এই ব্রাউজারে ইতিহাস সংরক্ষণ করা যায়নি। স্টোরেজ পরীক্ষা করে আবার চেষ্টা করুন।',
    imageError: 'ছবি স্থানীয়ভাবে বিশ্লেষণ করা যায়নি। নির্বাচিত ফসল ও ফাইলের নামের নিয়ম ব্যবহার করা হয়েছে।',
    matcher: 'স্থানীয় ফাইলের নাম ও রঙের নমুনাভিত্তিক অনুমান', filenameOnly: 'শুধু স্থানীয় ফাইলের নামের নিয়ম', confidenceNote: 'এই স্কোর উদাহরণ; মডেলের নিশ্চয়তা নয়।',
    dosageTitle: 'নিরাপদ মাত্রা পরিকল্পনা ক্যালকুলেটর', dosageSub: 'উদাহরণ মিশ্রণের মাত্রা দিয়ে জমির হিসাব; আগে নির্দিষ্ট পণ্যের লেবেল যাচাই করুন।',
    chooseTreatment: 'ব্যবস্থাপনা বাছুন', productType: 'ব্যবস্থাপনার ধরন', organism: 'সম্ভাব্য রোগজীবাণু',
    fieldTotal: 'হিসাবে ব্যবহৃত জমি', selectedFor: 'নির্বাচিত ব্যবস্থা', noImageDetected: 'ছবি আপলোড হয়নি; নির্বাচিত নমুনা নিয়ম দেখানো হচ্ছে।',
    buyInput: 'ইনপুট ক্রেডিট খুলুন (ডেমো)', openHistory: 'সাম্প্রতিক স্ক্যান', visualGuide: 'পাতার কাছের, আলোযুক্ত ছবি দিন; বিভিন্ন রোগের লক্ষণ একরকম হতে পারে।',
    removeHistoryConfirm: 'ডিভাইসে সংরক্ষিত সব ফসল স্বাস্থ্য স্ক্যান মুছবেন?', cancel: 'বাতিল', confirmClear: 'ইতিহাস মুছুন', autoMode: 'ছবি থেকে স্বয়ংক্রিয় শনাক্ত',
  },
} as const;

function unitLabel(lang: Language, unit: AreaUnit): string {
  const labels = copy[lang];
  if (unit === 'decimal') return labels.decimal;
  if (unit === 'katha') return labels.katha;
  if (unit === 'acre') return labels.acre;
  if (unit === 'hectare') return labels.hectare;
  return labels.bigha;
}

function roundDose(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function toDecimals(area: number, unit: AreaUnit): number {
  return areaInDecimals(area, unit);
}

function fromDecimals(area: number, unit: AreaUnit): number {
  return area / areaInDecimals(1, unit);
}

async function analyzeImageTone(file: File): Promise<ColorTone> {
  const imageUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('Image decode failed'));
      image.src = imageUrl;
    });
    const canvas = document.createElement('canvas');
    const size = 64;
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('Canvas analysis is unavailable');
    context.drawImage(image, 0, 0, size, size);
    const pixels = context.getImageData(0, 0, size, size).data;
    let visible = 0;
    let brown = 0;
    let yellow = 0;
    let dark = 0;
    for (let index = 0; index < pixels.length; index += 4) {
      const red = pixels[index];
      const green = pixels[index + 1];
      const blue = pixels[index + 2];
      const alpha = pixels[index + 3];
      if (alpha < 100) continue;
      visible += 1;
      if (red > green * 1.12 && green > blue * 1.05 && red > 55) brown += 1;
      if (red > 100 && green > 80 && red > green * 0.94 && green > blue * 1.15) yellow += 1;
      if ((red + green + blue) / 3 < 65) dark += 1;
    }
    if (!visible) throw new Error('No visible pixels in image');
    return { brown: brown / visible, yellow: yellow / visible, dark: dark / visible };
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

function chooseDisease(current: DiagnosisKey, crop: CropType | 'auto', filename: string | null, tone: ColorTone | null): DiagnosisKey {
  if (filename) {
    const named = diagnosisFromImageName(filename, crop);
    if (named) return named;
  }
  const selectedCrop = crop === 'auto' ? getDisease(current).crop : crop;
  if (tone) {
    if (selectedCrop === 'rice') return tone.brown > 0.1 ? 'rice-brown-spot' : 'rice';
    if (selectedCrop === 'tomato') return tone.yellow > 0.15 && tone.brown < 0.09 ? 'tomato-leaf-curl' : 'tomato-early-blight';
  }
  const candidate = getDisease(current);
  return candidate.crop === selectedCrop ? current : ({
    rice: 'rice',
    potato: 'potato',
    tomato: 'tomato-early-blight',
    chili: 'chili-anthracnose',
    wheat: 'wheat-leaf-rust',
    mango: 'mango-anthracnose',
  } as const)[selectedCrop];
}

export default function DoctorPage({
  lang, diagnosis, onDiagnosis, land, onLandChange, filename, imageFile, onFile, profileId, profileLocation, audioPlaying, onAudio, onBuyWithCredit,
}: Props) {
  const labels = copy[lang];
  const historyStorageKey = `${HISTORY_STORAGE_KEY}:${profileId || 'guest'}`;
  const [cropType, setCropType] = useState<CropType | 'auto'>('auto');
  const [areaUnit, setAreaUnit] = useState<AreaUnit>('bigha');
  const [resultId, setResultId] = useState<DiagnosisKey | null>(diagnosis);
  const [selectedTreatmentId, setSelectedTreatmentId] = useState('');
  const [tone, setTone] = useState<ColorTone | null>(null);
  const [resultMetrics, setResultMetrics] = useState<{ confidence: number; severity: number; foliage: number } | null>(null);
  const [scanning, setScanning] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [historyLoad] = useState(() => readDiagnosisHistory(historyStorageKey));
  const [historyError, setHistoryError] = useState(historyLoad.failed);
  const [savedNotice, setSavedNotice] = useState(false);
  const [history, setHistory] = useState<DiagnosisHistoryEntry[]>(historyLoad.entries);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const storeOrderRef = useRef<HTMLDivElement>(null);
  const doseAdviceRef = useRef<HTMLDivElement>(null);
  const result = resultId ? getDisease(resultId) : null;
  const selectedTreatment = result?.treatments.find((treatment) => treatment.id === selectedTreatmentId) ?? result?.treatments[0] ?? null;
  const areaBigha = areaInBigha(land, areaUnit);
  const estimatedWater = Math.max(0, areaBigha * WATER_LITRES_PER_BIGHA);
  const resultSeverity = resultMetrics?.severity ?? result?.severity ?? 0;
  const resultFoliage = resultMetrics?.foliage ?? result?.foliage ?? 0;
  const resultConfidence = resultMetrics?.confidence ?? (result ? Math.min(result.confidence, 78) : 0);
  const severityLabel = result
    ? resultSeverity < 34 ? labels.mild : resultSeverity < 66 ? labels.moderate : labels.severe
    : '';
  const severityTone = result
    ? resultSeverity < 34 ? 'bg-emerald-500' : resultSeverity < 66 ? 'bg-amber-500' : 'bg-rose-500'
    : 'bg-slate-300';
  const matchingScore = resultConfidence;
  const affectedFoliage = resultFoliage;
  const treatmentOptions = result?.treatments ?? [];
  const isChemical = Boolean(selectedTreatment && selectedTreatment.unit !== 'none');
  const doseMin = selectedTreatment && isChemical ? roundDose(estimatedWater * selectedTreatment.doseMin) : 0;
  const doseMax = selectedTreatment && isChemical ? roundDose(estimatedWater * selectedTreatment.doseMax) : 0;
  const doseExact = selectedTreatment && isChemical ? roundDose(estimatedWater * selectedTreatment.doseRecommended) : 0;
  const decimalArea = toDecimals(land, areaUnit);
  const landText = `${land.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', { maximumFractionDigits: 4 })} ${unitLabel(lang, areaUnit)}`;

  useEffect(() => {
    const loaded = readDiagnosisHistory(historyStorageKey);
    setHistory(loaded.entries);
    setHistoryError(loaded.failed);
  }, [historyStorageKey]);

  const handleSample = (next: DiagnosisKey) => {
    const disease = getDisease(next);
    onDiagnosis(next);
    setResultId(next);
    setCropType(disease.crop);
    setSelectedTreatmentId(disease.treatments[0]?.id ?? '');
    setTone(null);
    setResultMetrics({ confidence: Math.min(disease.confidence, 78), severity: disease.severity, foliage: disease.foliage });
    setImageError(false);
  };

  const handleCropChange = (next: CropType | 'auto') => {
    setCropType(next);
    if (next !== 'auto') {
      const nextDisease = getDisease(diagnosis);
      if (nextDisease.crop !== next) {
        const defaultByCrop: Record<CropType, DiagnosisKey> = {
          rice: 'rice', potato: 'potato', tomato: 'tomato-early-blight', chili: 'chili-anthracnose',
          wheat: 'wheat-leaf-rust', mango: 'mango-anthracnose',
        };
        onDiagnosis(defaultByCrop[next]);
      }
    }
  };

  const handleAreaUnitChange = (next: AreaUnit) => {
    onLandChange(Math.max(0.000001, fromDecimals(decimalArea, next)));
    setAreaUnit(next);
  };

  const runDiagnosis = async () => {
    setScanning(true);
    setImageError(false);
    setSavedNotice(false);
    let nextTone: ColorTone | null = null;
    if (imageFile) {
      try {
        nextTone = await analyzeImageTone(imageFile);
      } catch {
        setImageError(true);
      }
    }
    await new Promise((resolve) => window.setTimeout(resolve, 750));
    const nextDisease = chooseDisease(diagnosis, cropType, filename, nextTone);
    const disease = getDisease(nextDisease);
    onDiagnosis(nextDisease);
    setResultId(nextDisease);
    setCropType(disease.crop);
    setSelectedTreatmentId(disease.treatments[0]?.id ?? '');
    setTone(nextTone);
    const foliage = nextTone ? Math.max(5, Math.min(70, Math.round((nextTone.brown + nextTone.dark) * 100))) : disease.foliage;
    const severity = nextTone ? Math.max(10, Math.min(90, Math.round(15 + nextTone.brown * 100 + nextTone.dark * 80))) : disease.severity;
    setResultMetrics({ confidence: nextTone ? Math.min(disease.confidence, 88) : Math.min(disease.confidence, 78), severity, foliage });
    setScanning(false);
  };

  const saveReport = () => {
    if (!result) return;
    const entry: DiagnosisHistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      diseaseId: result.id,
      area: land,
      unit: areaUnit,
      filename,
      createdAt: new Date().toISOString(),
      treatmentId: selectedTreatment?.id,
      confidence: resultConfidence,
      severity: resultSeverity,
      foliage: resultFoliage,
    };
    const nextHistory = [entry, ...history].slice(0, 20);
    try {
      writeDiagnosisHistory(nextHistory, historyStorageKey);
      setHistory(nextHistory);
      setHistoryError(false);
      setSavedNotice(true);
    } catch {
      setHistoryError(true);
      setSavedNotice(false);
    }
  };

  const openReport = (entry: DiagnosisHistoryEntry) => {
    const disease = getDisease(entry.diseaseId);
    onDiagnosis(entry.diseaseId);
    setResultId(entry.diseaseId);
    setCropType(disease.crop);
    setSelectedTreatmentId(disease.treatments.find((treatment) => treatment.id === entry.treatmentId)?.id ?? disease.treatments[0]?.id ?? '');
    onLandChange(entry.area);
    setAreaUnit(entry.unit);
    setTone(null);
    setResultMetrics({
      confidence: entry.confidence ?? Math.min(disease.confidence, 78),
      severity: entry.severity ?? disease.severity,
      foliage: entry.foliage ?? disease.foliage,
    });
    setImageError(false);
    setSavedNotice(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearHistory = () => {
    try {
      localStorage.removeItem(historyStorageKey);
      setHistory([]);
      setHistoryError(false);
      setConfirmClearHistory(false);
    } catch {
      setHistoryError(true);
    }
  };

  const formattedDate = (date: string) => new Date(date).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-BD', { dateStyle: 'medium', timeStyle: 'short' });

  return <div className="space-y-6 animate-float-in">
    <SectionTitle
      eyebrow="BANGLA FIELD ASSISTANT"
      title={t(lang, 'cropDoctorTitle')}
      subtitle={t(lang, 'cropDoctorSub')}
      action={<SmallTag tone="amber"><Sparkles size={12} /> {labels.scanLabel}</SmallTag>}
    />

    <Card className="overflow-hidden">
      <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-4">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Leaf size={20} /></span>
          <div className="min-w-0 flex-1">
            <h3 className="font-extrabold text-slate-900">{lang === 'bn' ? 'ফসলের ছবি ও জমির তথ্য' : 'Crop photo and field details'}</h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">{labels.visualGuide}</p>
          </div>
          <SmallTag tone="slate">Local-only</SmallTag>
        </div>
      </div>
      <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-[1.05fr_.95fr]">
        <LeafDropzone lang={lang} diagnosis={diagnosis} onDiagnosis={handleSample} file={imageFile} onFile={onFile} />
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-700">{labels.cropType}</span>
              <select value={cropType} onChange={(event) => handleCropChange(event.target.value as CropType | 'auto')} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-emerald-500">
                {cropTypes.map((option) => <option key={option.id} value={option.id}>{option.id === 'auto' ? labels.autoMode : localize(option.label, lang)}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-700">{labels.area}</span>
              <div className="flex gap-2">
                <input type="number" min="0.000001" max="1000" step="0.000001" value={land} onChange={(event) => onLandChange(Math.max(0.000001, Math.min(1000, Number(event.target.value) || 0.000001)))} className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-extrabold text-emerald-900 outline-none focus:border-emerald-500" />
                <select aria-label={labels.unit} value={areaUnit} onChange={(event) => handleAreaUnitChange(event.target.value as AreaUnit)} className="w-40 rounded-xl border border-slate-200 bg-white px-2 py-2.5 text-xs font-bold text-slate-700 outline-none focus:border-emerald-500">
                  <option value="decimal">{labels.decimal}</option><option value="katha">{labels.katha}</option><option value="bigha">{labels.bigha}</option><option value="acre">{labels.acre}</option><option value="hectare">{labels.hectare}</option>
                </select>
              </div>
              <span className="mt-1.5 block text-[10px] text-slate-400">{labels.conversion}</span>
            </label>
          </div>
          <div className="flex items-start gap-2 rounded-xl border border-sky-100 bg-sky-50/70 p-3 text-xs leading-5 text-sky-900"><Info size={15} className="mt-0.5 shrink-0" /><span>{imageFile ? labels.photoLocal : labels.noImage}</span></div>
          <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-[11px] leading-4 text-slate-500"><Activity size={15} className="shrink-0 text-emerald-700" /><span>{labels.matcher}</span></div>
            <PrimaryButton onClick={runDiagnosis} disabled={scanning} className="w-full py-3 sm:w-auto">
              {scanning ? <><RotateCw size={15} className="animate-spin" />{labels.scanBusy}</> : <><Sparkles size={15} />{labels.diagnosisButton}</>}
            </PrimaryButton>
          </div>
          {imageError && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">{labels.imageError}</p>}
        </div>
      </div>
    </Card>

    {result && <div>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900">{labels.diagnosisResults}</h3>
          <p className="mt-1 text-xs text-slate-500">{labels.fieldDemo}</p>
        </div>
        <div className="flex items-center gap-2">
          {savedNotice && <SmallTag tone="green"><CheckCircle2 size={12} />{labels.saved}</SmallTag>}
          <button type="button" onClick={saveReport} className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-extrabold text-emerald-800 hover:bg-emerald-50"><BookOpenCheck size={15} />{labels.save}</button>
        </div>
      </div>

      <div className="space-y-5">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Leaf size={17} /></span><div><h3 className="font-extrabold text-slate-900">{labels.identification}</h3><p className="text-[11px] text-slate-400">{labels.fieldDemo}</p></div></div>
            <SmallTag tone="amber">{matchingScore}% {labels.confidence}</SmallTag>
          </div>
          <div className="space-y-5 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.14em] text-emerald-700">{localize(result.cropName, lang)}</p>
                <h4 className={`mt-1 text-xl font-extrabold text-slate-900 ${lang === 'bn' ? 'font-bangla' : ''}`}>{localize(result.diseaseName, lang)}</h4>
                <p className={`mt-0.5 text-xs font-semibold text-slate-500 ${lang === 'bn' ? '' : 'font-bangla'}`}>{localize(result.diseaseName, lang === 'bn' ? 'en' : 'bn')}</p>
                <p className="mt-1 text-xs text-slate-400">{result.organism}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <SmallTag tone="blue">{labels.pathogen}: {localize(result.pathogen, lang)}</SmallTag>
                <SmallTag tone={resultSeverity < 34 ? 'green' : 'amber'}><AlertTriangle size={11} />{severityLabel}</SmallTag>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <div className="mb-2 flex items-center justify-between gap-3 text-xs"><span className="font-bold text-slate-600">{labels.intensity}</span><strong className="text-slate-800">{resultSeverity}% · {severityLabel}</strong></div>
              <div className="h-2.5 overflow-hidden rounded-full bg-white"><div className={`h-full rounded-full transition-all ${severityTone}`} style={{ width: `${resultSeverity}%` }} /></div>
              <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs"><span className="text-slate-500">{labels.infectedFoliage}: <strong className="text-slate-800">{affectedFoliage}%</strong></span><SmallTag tone="amber"><Clock3 size={11} />{localize(result.urgency, lang)}</SmallTag></div>
              <p className="mt-2 text-[10px] leading-4 text-slate-400">{labels.visualEstimate}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <InfoList title={labels.symptoms} items={result.symptoms.map((item) => localize(item, lang))} />
              <InfoList title={labels.triggers} items={result.triggers.map((item) => localize(item, lang))} />
            </div>
            {imageFile && <p className="text-[10px] text-slate-400">{tone ? labels.matcher : labels.filenameOnly} · {labels.confidenceNote}</p>}
            <AudioButton lang={lang} playing={audioPlaying} onClick={onAudio} compact label={lang === 'bn' ? (audioPlaying ? 'পরামর্শ বন্ধ করুন' : 'বাংলায় পরামর্শ শুনুন') : (audioPlaying ? 'Stop advice' : 'Listen advice in Bangla')} />
          </div>
        </Card>

        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><h3 className="text-lg font-extrabold text-slate-900">{labels.sectionTwo}</h3><p className="mt-1 text-xs text-slate-500">{labels.amountUpdated}</p></div>
            <PrimaryButton onClick={() => doseAdviceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="w-full sm:w-auto"><FlaskConical size={15} />{labels.generateAmount}</PrimaryButton>
          </div>
          <Card className="p-4 sm:p-5">
            <p className="mb-2 text-xs font-bold uppercase tracking-[.14em] text-slate-400">{labels.options}</p>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label={labels.chooseTreatment}>
              {treatmentOptions.map((treatment) => (
                <button key={treatment.id} type="button" role="tab" aria-selected={selectedTreatment?.id === treatment.id} onClick={() => setSelectedTreatmentId(treatment.id)} className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${selectedTreatment?.id === treatment.id ? 'border-emerald-700 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-100' : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-200'}`}>
                  {treatment.name}
                </button>
              ))}
            </div>
          </Card>
          {selectedTreatment && <div ref={doseAdviceRef} className="scroll-mt-24"><TreatmentAdvice
            lang={lang}
            disease={result}
            treatment={selectedTreatment}
            exactAmount={doseExact}
            minAmount={doseMin}
            maxAmount={doseMax}
            waterLitres={roundDose(estimatedWater)}
            landText={landText}
            onOrder={() => storeOrderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          /></div>}
          {selectedTreatment && isChemical && <PrimaryButton onClick={() => onBuyWithCredit(selectedTreatment.name)} className="w-full sm:w-auto">{labels.buyInput}</PrimaryButton>}
          {selectedTreatment && isChemical
            ? <div ref={storeOrderRef} className="scroll-mt-24">
              <AgroStoreOrderPanel
                lang={lang}
                profileId={profileId}
                profileLocation={profileLocation}
                disease={result}
                treatment={selectedTreatment}
                quantity={doseExact}
                waterLitres={roundDose(estimatedWater)}
                landArea={land}
                landUnit={areaUnit}
              />
            </div>
            : <Card className="p-4 text-sm text-slate-600">{labels.noStoreOrder}</Card>}
        </section>
      </div>
    </div>}

    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-800"><ShieldAlert size={18} /></span><div><h3 className="text-sm font-extrabold text-amber-950">{lang === 'bn' ? 'কীটনাশক ব্যবহারের আগে নিরাপত্তা যাচাই করুন' : 'Verify safety before any pesticide use'}</h3><p className="mt-1 max-w-5xl text-xs leading-5 text-amber-950/80">{labels.disclaimer}</p></div></div>
        <SmallTag tone="amber"><AlertTriangle size={11} />{lang === 'bn' ? 'ডেমো মাত্রা' : 'Demo rates'}</SmallTag>
      </div>
    </Card>

    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div><h3 className="font-extrabold text-slate-900">{labels.recent}</h3><p className="mt-1 text-[11px] text-slate-500">{labels.profile}</p></div>
        <div className="flex items-center gap-2"><SmallTag tone="slate">{history.length}</SmallTag>{history.length > 0 && <button type="button" onClick={() => setConfirmClearHistory(true)} className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50">{labels.delete}</button>}</div>
      </div>
      <div className="p-4 sm:p-5">
        {historyError && <p role="alert" className="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{labels.historyError}</p>}
        {history.length === 0 ? <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center text-sm text-slate-500">{labels.noHistory}</p> : <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {history.map((entry) => {
            const disease = getDisease(entry.diseaseId);
            return <div key={entry.id} className="rounded-2xl border border-slate-100 bg-white p-4">
              <div className="flex items-start justify-between gap-2"><div><p className="text-sm font-extrabold text-slate-900">{localize(disease.diseaseName, lang)}</p><p className="mt-1 text-xs text-slate-500">{localize(disease.cropName, lang)} · {entry.area.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', { maximumFractionDigits: 2 })} {unitLabel(lang, entry.unit)}</p></div><SmallTag tone={(entry.severity ?? disease.severity) >= 66 ? 'amber' : 'green'}>{entry.severity ?? disease.severity}%</SmallTag></div>
              <p className="mt-2 truncate text-[10px] text-slate-400">{entry.filename || (lang === 'bn' ? 'নমুনা ডেমো' : 'Sample demo')} · {formattedDate(entry.createdAt)}</p>
              <button type="button" onClick={() => openReport(entry)} className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-emerald-800 hover:text-emerald-950"><BookOpenCheck size={13} />{labels.restore}</button>
            </div>;
          })}
        </div>}
      </div>
    </Card>
    <Modal open={confirmClearHistory} onClose={() => setConfirmClearHistory(false)} ariaLabel={labels.removeHistoryConfirm} size="max-w-md">
      <div className="flex shrink-0 items-center gap-3 border-b border-slate-100 p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-rose-50 text-rose-700"><Trash2 size={18}/></span><h3 className="text-base font-extrabold text-slate-900">{labels.removeHistoryConfirm}</h3></div>
      <div className="flex shrink-0 justify-end gap-2 p-5"><button type="button" onClick={() => setConfirmClearHistory(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50">{labels.cancel}</button><button type="button" onClick={clearHistory} className="rounded-xl bg-rose-700 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-rose-800">{labels.confirmClear}</button></div>
    </Modal>
  </div>;
}

function InfoList({ title, items }: { title: string; items: string[] }) {
  return <div>
    <h5 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-500">{title}</h5>
    <ul className="space-y-2">{items.map((item) => <li key={item} className="flex gap-2 text-xs leading-5 text-slate-600"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />{item}</li>)}</ul>
  </div>;
}

