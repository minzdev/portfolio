import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext.jsx';

const COMMANDS = ['help', 'whoami', 'ls', 'about', 'skills', 'experience', 'contact', 'hire', 'clear'];

/**
 * Command bar interaktif di bawah hero + sticky bottom di mobile.
 * Perintah men-scroll ke section terkait atau membuka mailto.
 */
export function CommandBar({ email }) {
    const { language } = useLanguage();
    const [value, setValue] = useState('');
    const [log, setLog] = useState([]);

    const goto = (id) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const run = (raw) => {
        const cmd = raw.trim().toLowerCase().replace(/^\$\s*/, '');
        if (!cmd) return;
        let out = '';
        if (cmd === 'help') out = `available: ${COMMANDS.join(' · ')}`;
        else if (cmd === 'whoami') goto('profile');
        else if (cmd === 'ls') out = 'profile.json  about.txt  experience.log  skills.json  education/  certs/';
        else if (cmd === 'about') goto('about');
        else if (cmd === 'skills') goto('skills');
        else if (cmd === 'experience' || cmd === 'exp') goto('experience');
        else if (cmd === 'education') goto('education');
        else if (cmd === 'certs' || cmd === 'certifications') goto('certifications');
        else if (cmd === 'contact') out = email || 'email tersedia di ./profile';
        else if (cmd === 'hire' || cmd === 'hire-me') {
            if (email) window.location.href = `mailto:${email}?subject=${encodeURIComponent(language === 'en' ? 'Job opportunity for you' : 'Tawaran kerja untuk Anda')}`;
            out = 'opening mail client...';
        } else if (cmd === 'clear') {
            setLog([]);
            setValue('');
            return;
        } else if (cmd.startsWith('cd ')) {
            const target = cmd.slice(3).replace('./', '').replace('/', '');
            goto(target || 'profile');
            out = `cd ~/${target}`;
        } else {
            out = `command not found: ${cmd} — try 'help'`;
        }
        setLog((l) => [...l.slice(-4), { cmd, out }]);
        setValue('');
    };

    return (
        <div className="mx-auto w-full max-w-4xl px-4">
            <div className="term-panel rounded-xl px-4 py-3">
                {log.length > 0 && (
                    <div className="mb-2 space-y-1 font-mono text-xs text-matrix-muted">
                        {log.map((l, i) => (
                            <p key={i}>
                                <span className="text-matrix-amber">➜</span> <span className="text-matrix-phosphor">${' '}{l.cmd}</span>
                                {l.out && <span className="block pl-4 text-matrix-dim">{l.out}</span>}
                            </p>
                        ))}
                    </div>
                )}
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        run(value);
                    }}
                    className="flex items-center gap-2 font-mono text-sm"
                >
                    <span className="shrink-0 text-matrix-amber">➜</span>
                    <span className="shrink-0 text-matrix-cyan">~</span>
                    <span className="shrink-0 text-matrix-phosphor">$</span>
                    <input
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        placeholder={language === 'en' ? "try 'help' — e.g. hire, skills, ls" : "coba 'help' — mis. hire, skills, ls"}
                        aria-label="terminal command"
                        className="w-full bg-transparent text-matrix-bright placeholder:text-matrix-dim/70 focus:outline-none"
                    />
                    <span className="caret-block hidden sm:inline-block" aria-hidden="true" />
                </form>
                <div className="mt-2 flex flex-wrap gap-1.5">
                    {COMMANDS.slice(0, 6).map((c) => (
                        <button
                            key={c}
                            type="button"
                            onClick={() => run(c)}
                            className="rounded border border-matrix-line bg-black/30 px-2 py-0.5 font-mono text-[11px] text-matrix-dim transition-colors hover:border-matrix-phosphor hover:text-matrix-phosphor"
                        >
                            {c}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
