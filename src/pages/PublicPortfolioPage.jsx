import { useEffect, useState } from 'react';
import { NavBar } from '../components/common/NavBar.jsx';
import { ProfileHeader } from '../components/public/ProfileHeader.jsx';
import { AboutSection } from '../components/public/AboutSection.jsx';
import { ExperienceSection } from '../components/public/ExperienceSection.jsx';
import { SkillsSection } from '../components/public/SkillsSection.jsx';
import { EducationSection } from '../components/public/EducationSection.jsx';
import { CertificationSection } from '../components/public/CertificationSection.jsx';
import { MatrixRain } from '../components/terminal/MatrixRain.jsx';
import { BootSequence } from '../components/terminal/BootSequence.jsx';
import { CommandBar } from '../components/terminal/CommandBar.jsx';
import { useContentSection } from '../hooks/useContentSection.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { THEMES } from '../utils/constants.js';

export function PublicPortfolioPage() {
    const [booted, setBooted] = useState(false);
    const { theme } = useTheme();
    const { language } = useLanguage();
    const { data: profile } = useContentSection('profile', { mode: 'doc' });
    const email = profile?.contact?.email;

    // Terminal-First selalu terasa gelap: paksa class dark saat halaman publik aktif,
    // tapi hormati toggle — simpan tema asli dan kembalikan saat unmount.
    useEffect(() => {
        const root = document.documentElement;
        const hadDark = root.classList.contains('dark');
        if (theme === THEMES.DARK && !hadDark) root.classList.add('dark');
        return () => {
            if (!hadDark && theme !== THEMES.DARK) root.classList.remove('dark');
        };
    }, [theme]);

    return (
        <div className="crt relative min-h-screen bg-matrix-void font-mono text-matrix-bright dark:bg-matrix-void dark:text-matrix-bright">
            <MatrixRain />
            {!booted && <BootSequence onDone={() => setBooted(true)} />}

            <div className="bg-blueprint pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
            <div className="relative z-10">
                <NavBar />
                <main className="space-y-6 pb-16">
                    <ProfileHeader />

                    <div className="pt-2">
                        <CommandBar email={email} />
                    </div>

                    <div className="mx-auto w-full max-w-4xl px-4">
                        <p className="ascii-dim select-none text-[11px] leading-4 opacity-70">
                            {'// ─────────────────────────────────────────────────'}<br />
                            {'//  $ ls ~/portfolio — 6 modules found. scroll ↓ or type command ↑'}<br />
                            {'// ─────────────────────────────────────────────────'}
                        </p>
                    </div>

                    <AboutSection />
                    <ExperienceSection />
                    <SkillsSection />
                    <EducationSection />
                    <CertificationSection />

                    {/* footer terminal */}
                    <footer className="mx-auto w-full max-w-4xl px-4 pt-4">
                        <div className="term-panel rounded-xl px-5 py-5 text-[12.5px] leading-6">
                            <p>
                                <span className="text-matrix-amber">➜</span> <span className="text-matrix-cyan">~</span>{' '}
                                <span className="text-matrix-phosphor">$ ./shutdown --hire-me</span>
                            </p>
                            <p className="text-matrix-muted">
                                {language === 'en'
                                    ? 'session ended. thanks for visiting — exit code 0. built with react + firebase.'
                                    : 'sesi berakhir. terima kasih sudah mampir — exit code 0. dibangun dengan react + firebase.'}
                            </p>
                            <p className="mt-2 flex flex-wrap items-center gap-x-4 text-matrix-dim">
                                <span>© 2026 suparman@dev</span>
                                <span>uptime: ∞</span>
                                {email && (
                                    <a href={`mailto:${email}`} className="text-matrix-phosphor underline-offset-4 hover:underline">
                                        {email}
                                    </a>
                                )}
                                <a href="#profile" className="hover:text-matrix-phosphor">$ reboot ↺</a>
                            </p>
                        </div>
                    </footer>
                </main>
            </div>
        </div>
    );
}
