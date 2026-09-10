import { useLanguage } from '../../context/LanguageContext.jsx';

const DEFAULT_MESSAGES = {
    id: 'Data belum tersedia.',
    en: 'Data is not available yet.',
};

export function EmptyState({ message }) {
    const { language, t } = useLanguage();

    let text;
    if (typeof message === 'string') {
        text = message;
    } else if (message != null) {
        text = t(message);
    } else {
        text = DEFAULT_MESSAGES[language] ?? DEFAULT_MESSAGES.id;
    }

    return (
        <div
            role="status"
            className="rounded-md border border-dashed border-matrix-line bg-black/30 px-4 py-6 text-center font-mono text-sm text-matrix-dim"
        >
            <span className="text-matrix-amber">$</span> {text} <span className="text-matrix-dim">— exit 1</span>
        </div>
    );
}
