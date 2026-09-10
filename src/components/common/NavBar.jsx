import { useLanguage } from '../../context/LanguageContext.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';
import { LanguageToggle } from './LanguageToggle.jsx';

const NAV_ITEMS = Object.freeze([
    { id: 'profile', label: { id: 'Profil', en: 'Profile' }, cmd: { id: './profil', en: './profile' } },
    { id: 'about', label: { id: 'Tentang Saya', en: 'About' }, cmd: { id: './tentang', en: './about' } },
    { id: 'experience', label: { id: 'Pengalaman', en: 'Experience' }, cmd: { id: './pengalaman', en: './experience' } },
    { id: 'skills', label: { id: 'Keahlian', en: 'Skills' }, cmd: { id: './skills', en: './skills' } },
    { id: 'education', label: { id: 'Pendidikan', en: 'Education' }, cmd: { id: './edu', en: './edu' } },
    { id: 'certifications', label: { id: 'Sertifikasi', en: 'Certifications' }, cmd: { id: './certs', en: './certs' } },
]);

export function NavBar() {
    const { language } = useLanguage();

    return (
        <header className="sticky top-0 z-50 border-b border-matrix-line bg-matrix-void/90 backdrop-blur-md">
            <nav
                aria-label={language === 'en' ? 'Main navigation' : 'Navigasi utama'}
                className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-2.5 font-mono"
            >
                {/* traffic lights + user */}
                <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-matrix-red shadow-[0_0_8px_rgba(255,85,85,0.7)]" />
                    <span className="h-3 w-3 rounded-full bg-matrix-amber shadow-[0_0_8px_rgba(255,176,0,0.7)]" />
                    <span className="h-3 w-3 rounded-full bg-matrix-phosphor shadow-[0_0_8px_rgba(51,255,102,0.7)]" />
                </div>

                <a
                    href="#profile"
                    className="ml-1 text-[13px] font-bold tracking-tight text-matrix-bright transition-colors hover:text-matrix-phosphor"
                >
                    <span className="text-matrix-dim">suparman@dev:</span>
                    <span className="text-matrix-cyan">~</span>
                    <span className="text-matrix-phosphor text-glow">$</span>
                </a>

                <ul className="order-last flex w-full flex-wrap items-center gap-x-1 gap-y-1 text-[12.5px] sm:order-none sm:w-auto sm:flex-1">
                    {NAV_ITEMS.map((item) => (
                        <li key={item.id}>
                            <a
                                href={`#${item.id}`}
                                aria-label={item.label[language] ?? item.label.id}
                                className="rounded px-2 py-1 text-matrix-muted transition-all hover:bg-matrix-phosphor/10 hover:text-matrix-phosphor hover:text-glow focus:outline-none focus-visible:ring-2 focus-visible:ring-matrix-phosphor"
                            >
                                <span aria-hidden="true"><span className="text-matrix-dim">cd</span> {item.cmd[language] ?? item.cmd.id}</span>
                            </a>
                        </li>
                    ))}
                </ul>

                <div className="ml-auto flex items-center gap-2">
                    <span className="hidden font-mono text-[11px] text-matrix-dim lg:inline">
                        utf-8 · zsh · 100%
                    </span>
                    <LanguageToggle />
                    <ThemeToggle />
                </div>
            </nav>
        </header>
    );
}
