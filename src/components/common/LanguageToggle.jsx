import { useLanguage } from '../../context/LanguageContext.jsx';
import { LANGUAGES } from '../../utils/constants.js';

const TOGGLE_LABELS = {
    id: 'Ganti bahasa ke Bahasa Inggris',
    en: 'Switch language to Indonesian',
};

export function LanguageToggle() {
    const { language, setLanguage } = useLanguage();

    const isIndonesian = language === LANGUAGES.ID;
    const nextLanguage = isIndonesian ? LANGUAGES.EN : LANGUAGES.ID;
    const label = TOGGLE_LABELS[language] ?? TOGGLE_LABELS.id;

    return (
        <button
            type="button"
            onClick={() => setLanguage(nextLanguage)}
            aria-label={label}
            title={label}
            className="inline-flex h-8 min-w-8 items-center justify-center rounded-md border border-matrix-line bg-black/40 px-2 font-mono text-xs font-bold uppercase text-matrix-amber transition-all hover:border-matrix-amber hover:shadow-[0_0_12px_rgba(255,176,0,0.35)] focus:outline-none focus-visible:ring-2 focus-visible:ring-matrix-amber"
        >
            {language}
        </button>
    );
}
