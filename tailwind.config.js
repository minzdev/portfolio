import { THEME_COLORS } from './src/utils/palette.js';

import { THEME_COLORS } from './src/utils/palette.js';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './index.html',
        './src/**/*.{js,jsx}',
    ],
    darkMode: 'class',
    theme: {
        extend: {
            // Warna tema bersumber dari palet tunggal (src/utils/palette.js)
            // agar konfigurasi dan data palet yang diuji tetap selaras.
            colors: {
                light: THEME_COLORS.light,
                dark: THEME_COLORS.dark,
                matrix: {
                    void: '#020604',
                    panel: '#060d08',
                    panel2: '#0a140d',
                    line: '#14301d',
                    phosphor: '#33ff66',
                    bright: '#a7ffbe',
                    dim: '#1d7a38',
                    muted: '#9df0b4',
                    amber: '#ffb000',
                    red: '#ff5555',
                    cyan: '#56e6c2',
                },
            },
            fontFamily: {
                mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
                display: ['"Space Grotesk"', '"JetBrains Mono"', 'sans-serif'],
            },
            boxShadow: {
                glow: '0 0 12px rgba(51, 255, 102, 0.35), 0 0 42px rgba(51, 255, 102, 0.12)',
                'glow-lg': '0 0 24px rgba(51, 255, 102, 0.28), 0 0 80px rgba(51, 255, 102, 0.12)',
            },
            keyframes: {
                blink: { '0%, 49%': { opacity: '1' }, '50%, 100%': { opacity: '0' } },
                scan: { '0%': { transform: 'translateY(-100%)' }, '100%': { transform: 'translateY(100vh)' } },
                flicker: {
                    '0%, 100%': { opacity: '1' },
                    '92%': { opacity: '1' },
                    '93%': { opacity: '0.6' },
                    '94%': { opacity: '1' },
                    '97%': { opacity: '0.85' },
                },
            },
            animation: {
                blink: 'blink 1.06s step-end infinite',
                flicker: 'flicker 6s linear infinite',
            },
        },
    },
    plugins: [],
};
