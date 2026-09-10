import { useEffect, useState } from 'react';

/**
 * Efek ketik (typewriter) untuk perintah terminal.
 * Mengembalikan teks yang sudah diketik sejauh ini + status selesai.
 */
export function useTypewriter(text, { speed = 34, startDelay = 350, active = true } = {}) {
    const [output, setOutput] = useState('');
    const [done, setDone] = useState(false);

    useEffect(() => {
        if (!active) return;
        setOutput('');
        setDone(false);
        let i = 0;
        let timer;
        const start = setTimeout(function tick() {
            timer = setInterval(() => {
                i += 1;
                setOutput(text.slice(0, i));
                if (i >= text.length) {
                    clearInterval(timer);
                    setDone(true);
                }
            }, speed);
        }, startDelay);
        return () => {
            clearTimeout(start);
            if (timer) clearInterval(timer);
        };
    }, [text, speed, startDelay, active]);

    return { output, done };
}

export function Typewriter({ text, className = '', speed, startDelay }) {
    const { output, done } = useTypewriter(text, { speed, startDelay });
    return (
        <span className={className}>
            {output}
            {!done && <span className="caret-block ml-1" aria-hidden="true" />}
        </span>
    );
}
