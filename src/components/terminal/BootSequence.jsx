import { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext.jsx';

const LINES_ID = [
    '> initializing suparman.dev v2.0 ...',
    '> loading modules: [profile] [about] [experience] [skills] OK',
    '> decrypting personality ... ██████████ 100%',
    '> access granted. selamat datang, recruiter.',
];

const LINES_EN = [
    '> initializing suparman.dev v2.0 ...',
    '> loading modules: [profile] [about] [experience] [skills] OK',
    '> decrypting personality ... ██████████ 100%',
    '> access granted. welcome, recruiter.',
];

/**
 * Boot sequence fullscreen yang bisa di-skip. Hilang otomatis ~2.4s.
 */
export function BootSequence({ onDone }) {
    const { language } = useLanguage();
    const lines = language === 'en' ? LINES_EN : LINES_ID;
    const [count, setCount] = useState(0);

    useEffect(() => {
        if (count >= lines.length) {
            const t = setTimeout(() => onDone?.(), 450);
            return () => clearTimeout(t);
        }
        const t = setTimeout(() => setCount((c) => c + 1), count === 0 ? 200 : 380);
        return () => clearTimeout(t);
    }, [count, lines.length, onDone]);

    return (
        <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-matrix-void px-6"
            role="status"
            aria-label="booting"
            onClick={() => onDone?.()}
        >
            <div className="w-full max-w-xl font-mono text-sm leading-7 text-matrix-phosphor">
                <p className="ascii-dim mb-4 select-none">
                    {' ____  _   _ ___  ____  _____ ____  __  __    _    _   _ '}
                    <br />
                    {'/ ___|| | | |_ _||  _ \\| ____|  _ \\|  \\/  |  / \\  | \\ | |'}
                    <br />
                    {'\\___ \\| | | || | | |_) |  _| | |_) | |\\/| | / _ \\ |  \\| |'}
                    <br />
                    {' ___) | |_| || | |  __/| |___|  _ <| |  | |/ ___ \\| |\\  |'}
                    <br />
                    {'|____/ \\___/|___||_|   |_____|_| \\_\\_|  |_/_/   \\_\\_| \\_|'}
                </p>
                {lines.slice(0, count).map((l) => (
                    <p key={l} className="text-glow">{l}</p>
                ))}
                <p className="mt-2">
                    <span className="text-matrix-dim">➜</span> <span className="caret-block" />
                </p>
                <p className="mt-4 text-[11px] text-matrix-dim">[ click anywhere to skip ]</p>
            </div>
        </div>
    );
}
