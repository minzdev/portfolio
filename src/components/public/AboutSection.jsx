import { useLanguage } from '../../context/LanguageContext.jsx';
import { useContentSection } from '../../hooks/useContentSection.js';
import { TerminalBlock } from '../terminal/TerminalBlock.jsx';

const TEXT = {
    title: { id: 'Tentang Saya', en: 'About' },
    loading: { id: 'Memuat…', en: 'Loading…' },
    error: { id: 'Gagal memuat Tentang Saya.', en: 'Failed to load About.' },
};

export function AboutSection() {
    const { language, t } = useLanguage();
    const { data, loading, error } = useContentSection('about', { mode: 'doc' });

    return (
        <TerminalBlock id="about" file="about.txt" comment={TEXT.title[language] ?? TEXT.title.id}>
            <h2 className="mb-3 text-[11px] uppercase tracking-[0.25em] text-matrix-dim">
                <span className="text-matrix-amber">#</span> {TEXT.title[language] ?? TEXT.title.id}
            </h2>
            {loading ? (
                <p className="text-matrix-muted">
                    {TEXT.loading[language] ?? TEXT.loading.id}
                    <span className="caret-block ml-2" />
                </p>
            ) : error ? (
                <p role="alert" className="text-matrix-red">
                    {TEXT.error[language] ?? TEXT.error.id}
                </p>
            ) : (
                <>
                    <p className="ascii-dim select-none text-[12px]">{'/* ── README ───────────────────── */'}</p>
                    <p className="mt-2 max-w-3xl whitespace-pre-line text-matrix-bright">
                        {data?.body != null ? t(data.body) : ''}
                        <span className="caret-block ml-2" aria-hidden="true" />
                    </p>
                </>
            )}
        </TerminalBlock>
    );
}
