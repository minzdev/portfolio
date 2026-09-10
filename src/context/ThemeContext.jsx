import { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_THEME, THEMES, THEME_VALUES } from '../utils/constants.js';

/** Kunci penyimpanan preferensi tema pada localStorage. */
export const THEME_STORAGE_KEY = 'portfolio-theme';

/**
 * @typedef {Object} ThemeContextValue
 * @property {'light'|'dark'} theme - Tema aktif.
 * @property {() => void} toggleTheme - Mengalihkan tema antara terang dan gelap.
 */

const ThemeContext = createContext(/** @type {ThemeContextValue|null} */(null));

/**
 * Membaca preferensi tema tersimpan dari localStorage.
 *
 * Mengembalikan tema tersimpan bila valid; bila tidak ada preferensi atau
 * nilainya tidak valid, mengembalikan tema bawaan (`light`). (Persyaratan 7.4, 7.5)
 *
 * @returns {'light'|'dark'} Tema awal.
 */
function readStoredTheme() {
    try {
        const stored = localStorage.getItem(THEME_STORAGE_KEY);
        if (stored && THEME_VALUES.includes(stored)) {
            return stored;
        }
    } catch {
        // Akses localStorage gagal: gunakan tema bawaan.
    }
    return DEFAULT_THEME;
}

/**
 * Menerapkan kelas `dark` pada elemen root sesuai tema aktif.
 *
 * @param {'light'|'dark'} theme - Tema aktif.
 */
function applyThemeClass(theme) {
    const root = document.documentElement;
    if (theme === THEMES.DARK) {
        root.classList.add('dark');
    } else {
        root.classList.remove('dark');
    }
}

/**
 * Provider Theme_Manager. Menyediakan tema aktif dan fungsi toggle,
 * menerapkan kelas `dark` pada elemen root, serta menyimpan preferensi
 * ke localStorage saat berubah. (Persyaratan 7.2, 7.3, 7.4, 7.5)
 *
 * @param {{ children: import('react').ReactNode }} props
 */
export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(readStoredTheme);

    useEffect(() => {
        applyThemeClass(theme);
        try {
            localStorage.setItem(THEME_STORAGE_KEY, theme);
        } catch {
            // Penyimpanan gagal: preferensi tidak persisten, tetapi UI tetap berfungsi.
        }
    }, [theme]);

    /** Mengalihkan tema antara terang dan gelap (involutif). (Persyaratan 7.2) */
    const toggleTheme = () => {
        setTheme((prev) => (prev === THEMES.LIGHT ? THEMES.DARK : THEMES.LIGHT));
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

/**
 * Hook untuk mengakses Theme_Manager.
 *
 * @returns {ThemeContextValue}
 */
export function useTheme() {
    const context = useContext(ThemeContext);
    if (context == null) {
        throw new Error('useTheme harus digunakan di dalam ThemeProvider');
    }
    return context;
}
