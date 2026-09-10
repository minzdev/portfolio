import { useEffect, useRef } from 'react';

/**
 * Hujan karakter Matrix di canvas. Sangat ringan: 1 canvas fixed, opacity rendah.
 */
export function MatrixRain() {
    const ref = useRef(null);

    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let raf = 0;
        let cols = 0;
        let drops = [];
        const glyphs = '01<>[]{}=+*#アイタカサハマヤラワ0123456789$'.split('');

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            cols = Math.floor(canvas.width / 18);
            drops = Array.from({ length: cols }, () => Math.random() * -40);
        };

        resize();
        window.addEventListener('resize', resize);
        ctx.font = '15px "JetBrains Mono", monospace';

        const tick = () => {
            ctx.fillStyle = 'rgba(2, 6, 4, 0.14)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = 'rgba(51, 255, 102, 0.5)';
            for (let i = 0; i < drops.length; i += 1) {
                const ch = glyphs[Math.floor(Math.random() * glyphs.length)];
                ctx.fillText(ch, i * 18, drops[i] * 18);
                if (drops[i] * 18 > canvas.height && Math.random() > 0.976) drops[i] = 0;
                drops[i] += 1;
            }
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resize);
        };
    }, []);

    return (
        <canvas
            ref={ref}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 opacity-[0.16]"
        />
    );
}
