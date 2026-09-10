import { useLanguage } from '../../context/LanguageContext.jsx';
import { useContentSection } from '../../hooks/useContentSection.js';
import { sortByDateDesc } from '../../utils/sort.js';
import { formatPeriod } from '../../utils/period.js';
import { EmptyState } from '../common/EmptyState.jsx';
import { TerminalBlock } from '../terminal/TerminalBlock.jsx';

const TEXT = {
    title: { id: 'Pendidikan', en: 'Education' },
    loading: { id: 'Memuat pendidikan…', en: 'Loading education…' },
    error: { id: 'Gagal memuat pendidikan.', en: 'Failed to load education.' },
};

export function EducationSection() {
    const { language, t } = useLanguage();
    const { data, loading, error } = useContentSection('education');

    const entries = sortByDateDesc(Array.isArray(data) ? data : []);

    return (
        <TerminalBlock id="education" file="education.db" comment="SELECT * FROM edu">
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
                            className="flex gap-3 rounded-lg border border-matrix-line bg-black/30 p-4 transition-colors hover:border-matrix-phosphor/60"
                        >
                            <span className="mt-1 font-mono text-matrix-phosphor">▸</span>
                            <div>
                                <h3 className="font-bold text-matrix-bright">
                                    {entry.institution ?? ''}
                                </h3>
                                <p className="text-sm text-matrix-cyan">
                                    {entry.program != null ? t(entry.program) : ''}
                                </p>
                                <p className="font-mono text-xs text-matrix-dim">
                                    [<span>{formatPeriod(entry.startDate, entry.endDate, language)}</span>]
                                </p>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </TerminalBlock>
    );
}
