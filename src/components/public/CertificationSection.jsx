import { useLanguage } from '../../context/LanguageContext.jsx';
import { useContentSection } from '../../hooks/useContentSection.js';
import { sortByYearDesc } from '../../utils/sort.js';
import { EmptyState } from '../common/EmptyState.jsx';
import { TerminalBlock } from '../terminal/TerminalBlock.jsx';

const TEXT = {
    title: { id: 'Pelatihan & Sertifikasi', en: 'Certifications' },
    loading: { id: 'Memuat sertifikasi…', en: 'Loading certifications…' },
    error: { id: 'Gagal memuat sertifikasi.', en: 'Failed to load certifications.' },
};

export function CertificationSection() {
    const { language } = useLanguage();
    const { data, loading, error } = useContentSection('certifications');

    const entries = sortByYearDesc(Array.isArray(data) ? data : []);

    return (
        <TerminalBlock id="certifications" file="certs.sh" comment="chmod +x achievements">
            <h2 className="mb-4 text-[11px] uppercase tracking-[0.25em] text-matrix-dim">
                <span className="text-matrix-amber">#</span> {TEXT.title[language] ?? TEXT.title.id}
            </h2>

            {loading ? (
                <p className="text-matrix-muted">{TEXT.loading[language] ?? TEXT.loading.id}<span className="caret-block ml-2" /></p>
            ) : error ? (
                <p role="alert" className="text-matrix-red">{TEXT.error[language] ?? TEXT.error.id}</p>
            ) : entries.length === 0 ? (
                <EmptyState />
            ) : (
                <ul className="space-y-3">
                    {entries.map((entry) => (
                        <li
                            key={entry.id}
                            className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-matrix-line bg-black/30 px-4 py-3 transition-colors hover:border-matrix-amber/60"
                        >
                            <span className="rounded border border-matrix-amber/40 bg-matrix-amber/10 px-1.5 py-0.5 font-mono text-[11px] font-bold text-matrix-amber">
                                <span aria-hidden="true">✓ </span><span>{entry.year ?? ''}</span>
                            </span>
                            <h3 className="font-bold text-matrix-bright">
                                {entry.name ?? ''}
                            </h3>
                            <p className="w-full font-mono text-xs text-matrix-dim sm:ml-auto sm:w-auto">
                                <span aria-hidden="true">@</span><span>{entry.issuer ?? ''}</span>
                            </p>
                        </li>
                    ))}
                </ul>
            )}
        </TerminalBlock>
    );
}
