import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles } from 'lucide-react';
import type { Language } from '../../types';
import ConsultantChatPopup from './ConsultantChatPopup';

type ConsultantLauncherProps = {
  lang: Language;
  onClick: () => void;
  variant?: 'square' | 'floating';
  hidden?: boolean;
};

export function ConsultantLauncher({ lang, onClick, variant = 'floating', hidden = false }: ConsultantLauncherProps) {
  const label = lang === 'bn' ? 'কৃষি পরামর্শক' : 'Agricultural consultant';
  const floating = variant === 'floating';

  const launcher = <button
    type="button"
    onClick={onClick}
    aria-label={label}
    aria-hidden={hidden || undefined}
    tabIndex={hidden ? -1 : undefined}
    title={label}
    className={`consultant-ai-gradient ${floating ? 'consultant-launcher-floating' : `consultant-launcher-square ${hidden ? 'is-hidden' : ''}`}`}
  >
    <Sparkles size={floating ? 25 : 28} strokeWidth={1.8} className="consultant-ai-sparkle" />
    {floating
      ? <span className="consultant-launcher-label">{label}</span>
      : <span className="consultant-ai-tooltip">{label}</span>}
  </button>;

  return floating ? createPortal(launcher, document.body) : launcher;
}

export function FloatingConsultantAssistant({ lang }: { lang: Language }) {
  const [isOpen, setIsOpen] = useState(false);

  return <>
    <ConsultantLauncher lang={lang} onClick={() => setIsOpen(true)} />
    {isOpen && <ConsultantChatPopup context={null} onClose={() => setIsOpen(false)} />}
  </>;
}
