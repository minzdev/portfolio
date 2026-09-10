import { useLanguage } from '../../context/LanguageContext.jsx';
import { useContentSection } from '../../hooks/useContentSection.js';
import { sortByDateDesc } from '../../utils/sort.js';
import { formatPeriod } from '../../utils/period.js';
import { EmptyState } from '../common/EmptyState.jsx';
import { TerminalBlock } from '../terminal/TerminalBlock.jsx';

const TEXT = {
    title: { id: 'Pengalaman Kerja', en: 'Experience' },
    loading: { id: 'Memuat pengalaman…', en: 'Loading experience…' },
    error: { id: 'Gagal memuat pengalaman kerja.', en: 'Failed to load experience.' },
};

export function ExperienceSection() {
    const { language, t } = useLanguage();
    const { data, loading, error } = useContentSection('experience');

    const entries = sortByDateDesc(Array.isArray(data) ? data : []);

    return (
        <TerminalBlock id="experience" file="experience.log" comment="git log --career">
            <h2 className="mb-4 text-[11px] uppercase tracking-[0.25em] text-matrix-dim">
                <span className="text-matrix-amber">#</span> {TEXT.title[language] ?? TEXT.title.id}{' '}
                <span className="text-matrix-dim">({entries.length} commits)</span>
            </h2>

            {loading ? (
                <p className="text-matrix-muted">{TEXT.loading[language] ?? TEXT.loading.id}<span className="caret-block ml-2" /></p>
            ) : error ? (
                <p role="alert" className="text-matrix-red">{TEXT.error[language] ?? TEXT.error.id}</p>
            ) : entries.length === 0 ? (
                <EmptyState />
            ) : (
                <ul className="space-y-4">
                    {entries.map((entry, idx) => (
                        <li
                            key={entry.id}
                            className="rounded-lg border border-matrix-line bg-black/30 p-4 transition-colors hover:border-matrix-phosphor/60"
                        >
                            <p className="mb-2 font-mono text-[11px] text-matrix-dim">
                                <span className="text-matrix-amber">●</span> commit_{String(entries.length - idx).padStart(3, '0')} ·{' '}
                                <span>{formatPeriod(entry.startDate, entry.endDate, language)}</span>
                            </p>
                            <h3 className="font-bold text-matrix-phosphor">
                                {entry.jobTitle != null ? t(entry.jobTitle) : ''}
                            </h3>
                            <p className="text-sm text-matrix-amber">
                                <span aria-hidden="true">@ </span><span>{entry.company ?? ''}</span>
                            </p>
                            {entry.description != null && (
                                <p className="mt-2 whitespace-pre-line text-matrix-bright/90">
                                    <span className="text-matrix-dim" aria-hidden="true">&gt; </span><span>{t(entry.description)}</span>
                                </p>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </TerminalBlock>
    );
}
