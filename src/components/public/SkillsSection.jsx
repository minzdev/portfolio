import { useLanguage } from '../../context/LanguageContext.jsx';
import { useContentSection } from '../../hooks/useContentSection.js';
import { EmptyState } from '../common/EmptyState.jsx';
import { TerminalBlock } from '../terminal/TerminalBlock.jsx';

const TEXT = {
    title: { id: 'Keahlian', en: 'Skills' },
    loading: { id: 'Memuat keahlian…', en: 'Loading skills…' },
    error: { id: 'Gagal memuat keahlian.', en: 'Failed to load skills.' },
};

function sortByOrder(categories) {
    return [...categories].sort((a, b) => {
        const orderA = Number.isFinite(a?.order) ? a.order : Number.POSITIVE_INFINITY;
        const orderB = Number.isFinite(b?.order) ? b.order : Number.POSITIVE_INFINITY;
        return orderA - orderB;
    });
}

function barWidth(index, total) {
    if (total <= 1) return 90;
    return Math.max(38, 92 - index * Math.floor(50 / total));
}

export function SkillsSection() {
    const { language, t } = useLanguage();
    const { data, loading, error } = useContentSection('skills');

    const categories = sortByOrder(Array.isArray(data) ? data : []);

    return (
        <TerminalBlock id="skills" file="skills.json" comment="npx skills --list">
            <h2 className="mb-4 text-[11px] uppercase tracking-[0.25em] text-matrix-dim">
                <span className="text-matrix-amber">#</span> {TEXT.title[language] ?? TEXT.title.id}
            </h2>

            {loading ? (
                <p className="text-matrix-muted">{TEXT.loading[language] ?? TEXT.loading.id}<span className="caret-block ml-2" /></p>
            ) : error ? (
                <p role="alert" className="text-matrix-red">{TEXT.error[language] ?? TEXT.error.id}</p>
            ) : categories.length === 0 ? (
                <EmptyState />
            ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                    {categories.map((category, ci) => (
                        <div
                            key={category.id}
                            className="rounded-lg border border-matrix-line bg-black/30 p-4 transition-colors hover:border-matrix-phosphor/60"
                        >
                            <h3 className="mb-3 text-sm font-bold text-matrix-cyan">
                                <span className="text-matrix-dim">./</span>{category.categoryName != null ? t(category.categoryName) : ''}
                            </h3>
                            <ul className="space-y-2">
                                {(Array.isArray(category.items) ? category.items : []).map((item, index) => (
                                    <li key={`${category.id}-${index}`}>
                                        <div className="mb-1 flex items-center justify-between text-[13px]">
                                            <span className="text-matrix-bright">{item}</span>
                                            <span className="text-[11px] text-matrix-dim">{barWidth(index, category.items.length)}%</span>
                                        </div>
                                        <div className="h-1.5 overflow-hidden rounded-full bg-matrix-line/60">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-matrix-dim via-matrix-phosphor to-matrix-bright shadow-glow"
                                                style={{ width: `${barWidth(index + ci, category.items.length + 1)}%` }}
                                            />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            )}
        </TerminalBlock>
    );
}
