import { useLanguage } from '../../context/LanguageContext.jsx';
import { useContentSection } from '../../hooks/useContentSection.js';
import { Typewriter } from '../terminal/Typewriter.jsx';

const STATUS = {
    loading: { id: 'Memuat profil…', en: 'Loading profile…' },
    error: { id: 'Gagal memuat profil.', en: 'Failed to load profile.' },
};

export function ProfileHeader() {
    const { language, t } = useLanguage();
    const { data, loading, error } = useContentSection('profile', { mode: 'doc' });

    const contact = data?.contact ?? {};
    const name = data?.name ?? 'Suparman';

    return (
        <section id="profile" aria-label={language === 'en' ? 'Profile' : 'Profil'} className="relative mx-auto w-full max-w-4xl scroll-mt-28 px-4 pt-10">
            <div className="term-panel overflow-hidden rounded-xl shadow-glow-lg">
                <div className="flex items-center gap-2 border-b border-matrix-line bg-black/40 px-4 py-2.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-matrix-red/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-matrix-amber/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-matrix-phosphor/80" />
                    <span className="ml-3 font-mono text-[11px] tracking-wider text-matrix-dim">
                        suparman@dev: ~/whoami — zsh
                    </span>
                    <span className="ml-auto hidden font-mono text-[11px] text-matrix-dim sm:inline">
                        # portfolio v2.0
                    </span>
                </div>

                <div className="px-5 py-6 sm:px-8 sm:py-8">
                    {loading ? (
                        <p className="font-mono text-matrix-muted">
                            <span className="text-matrix-amber">$</span> {STATUS.loading[language] ?? STATUS.loading.id}
                            <span className="caret-block ml-2" />
                        </p>
                    ) : error ? (
                        <p role="alert" className="font-mono text-matrix-red">
                            <span>$</span> {STATUS.error[language] ?? STATUS.error.id} <span className="text-matrix-dim">— exit 1</span>
                        </p>
                    ) : (
                        <div className="space-y-5">
                            <p className="font-mono text-[13px] text-matrix-dim sm:text-sm">
                                <span className="text-matrix-amber">➜</span> <span className="text-matrix-cyan">~</span>{' '}
                                <span className="text-matrix-bright"><Typewriter text="whoami && cat ./profile.json" speed={38} /></span>
                            </p>

                            <div className="font-mono text-[13px] leading-6 sm:text-sm">
                                <p><span className="text-matrix-dim">{'{'}</span></p>
                                <p className="pl-4">
                                    <span className="text-matrix-cyan">&quot;name&quot;</span>
                                    <span className="text-matrix-dim">: &quot;</span>
                                    <span className="text-matrix-phosphor text-glow text-lg font-bold sm:text-2xl">{name}</span>
                                    <span className="text-matrix-dim">&quot;,</span>
                                </p>
                                {data?.summary != null && (
                                    <p className="pl-4">
                                        <span className="text-matrix-cyan">&quot;role&quot;</span>
                                        <span className="text-matrix-dim">: &quot;</span>
                                        <span className="text-matrix-bright">{t(data.summary)}</span>
                                        <span className="text-matrix-dim">&quot;,</span>
                                    </p>
                                )}
                                <p className="pl-4">
                                    <span className="text-matrix-cyan">&quot;status&quot;</span>
                                    <span className="text-matrix-dim">: </span>
                                    <span className="text-matrix-amber text-glow-amber">&quot;open_to_work: true&quot;</span>
                                    <span className="text-matrix-dim">,</span>
                                </p>
                                <p className="pl-4">
                                    <span className="text-matrix-cyan">&quot;stack&quot;</span>
                                    <span className="text-matrix-dim">: [</span>
                                    <span className="text-matrix-muted">&quot;react&quot;, &quot;node&quot;, &quot;firebase&quot;</span>
                                    <span className="text-matrix-dim">]</span>
                                </p>
                                <p><span className="text-matrix-dim">{'}'}</span></p>
                            </div>

                            <ul className="flex flex-col gap-2 font-mono text-[13px] text-matrix-muted sm:flex-row sm:flex-wrap sm:gap-x-5">
                                {contact.location && (
                                    <li><span className="text-matrix-dim">location=</span><span className="text-matrix-bright">{contact.location}</span></li>
                                )}
                                {contact.phone && (
                                    <li><span className="text-matrix-dim">phone=</span><span className="text-matrix-bright">{contact.phone}</span></li>
                                )}
                                {contact.email && (
                                    <li>
                                        <span className="text-matrix-dim">email=</span>
                                        <a
                                            href={`mailto:${contact.email}`}
                                            className="rounded text-matrix-phosphor underline decoration-matrix-dim underline-offset-4 transition-all hover:text-matrix-bright hover:text-glow focus:outline-none focus-visible:ring-2 focus-visible:ring-matrix-phosphor"
                                        >
                                            {contact.email}
                                        </a>
                                    </li>
                                )}
                            </ul>

                            <div className="flex flex-wrap gap-3 pt-1 font-mono text-[13px]">
                                <a
                                    href="#about"
                                    className="rounded-md bg-matrix-phosphor px-4 py-2 font-bold text-matrix-void shadow-glow transition-all hover:bg-matrix-bright"
                                >
                                    $ ./hire-me --now
                                </a>
                                {contact.email && (
                                    <a
                                        href={`mailto:${contact.email}`}
                                        className="rounded-md border border-matrix-line px-4 py-2 text-matrix-phosphor transition-all hover:border-matrix-phosphor hover:shadow-glow"
                                    >
                                        $ mail {contact.email}
                                    </a>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
