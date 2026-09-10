import { useTheme } from '../../context/ThemeContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { THEMES } from '../../utils/constants.js';

const THEME_LABELS = {
    id: {
        toLight: 'Beralih ke tema terang',
        toDark: 'Beralih ke tema gelap',
    },
    en: {
        toLight: 'Switch to light theme',
        toDark: 'Switch to dark theme',
    },
};

export function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();
    const { language } = useLanguage();

    const isDark = theme === THEMES.DARK;
    const labels = THEME_LABELS[language] ?? THEME_LABELS.id;
    const label = isDark ? labels.toLight : labels.toDark;

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={label}
            title={label}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-matrix-line bg-black/40 font-mono text-sm text-matrix-phosphor transition-all hover:border-matrix-phosphor hover:shadow-glow focus:outline-none focus-visible:ring-2 focus-visible:ring-matrix-phosphor"
        >
            <span aria-hidden="true" className="leading-none">
                {isDark ? '[◐]' : '[◑]'}
            </span>
        </button>
    );
}
