import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_LANGUAGE, LANGUAGE_VALUES } from '../utils/constants.js';
import { resolveLocalizedText } from '../utils/localize.js';

/** Kunci penyimpanan preferensi bahasa pada localStorage. */
export const LANGUAGE_STORAGE_KEY = 'portfolio-language';

/**
 * @typedef {Object} LanguageContextValue
 * @property {'id'|'en'} language - Bahasa aktif.
 * @property {(lang: 'id'|'en') => void} setLanguage - Mengubah bahasa aktif.
 * @property {(text: import('../utils/types.js').LocalizedText) => string} t - Menyelesaikan teks dwibahasa pada bahasa aktif.
 */

const LanguageContext = createContext(/** @type {LanguageContextValue|null} */(null));

/**
 * Membaca preferensi bahasa tersimpan dari localStorage.
 *
 * Mengembalikan bahasa tersimpan bila valid; bila tidak ada preferensi atau
 * nilainya tidak valid, mengembalikan bahasa bawaan (`id`). (Persyaratan 8.5, 8.6)
 *
 * @returns {'id'|'en'} Bahasa awal.
 */
function readStoredLanguage() {
    try {
        const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
        if (stored && LANGUAGE_VALUES.includes(stored)) {
            return stored;
        }
    } catch {
        // Akses localStorage gagal: gunakan bahasa bawaan.
    }
    return DEFAULT_LANGUAGE;
}

/**
 * Provider Language_Manager. Menyediakan bahasa aktif, fungsi pengubah bahasa,
 * dan helper `t` yang memanggil resolveLocalizedText, serta menyimpan preferensi
 * ke localStorage saat berubah. (Persyaratan 8.2, 8.3, 8.4, 8.5, 8.6)
 *
 * @param {{ children: import('react').ReactNode }} props
 */
export function LanguageProvider({ children }) {
    const [language, setLanguageState] = useState(readStoredLanguage);

    useEffect(() => {
        try {
            localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
        } catch {
            // Penyimpanan gagal: preferensi tidak persisten, tetapi UI tetap berfungsi.
        }
    }, [language]);

    /** Mengubah bahasa aktif hanya bila nilainya valid. (Persyaratan 8.2, 8.3) */
    const setLanguage = useCallback((lang) => {
        if (LANGUAGE_VALUES.includes(lang)) {
            setLanguageState(lang);
        }
    }, []);

    /** Menyelesaikan teks dwibahasa pada bahasa aktif dengan fallback bawaan. (Persyaratan 8.7) */
    const t = useCallback(
        (text) => resolveLocalizedText(text, language, DEFAULT_LANGUAGE),
        [language]
    );

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

/**
 * Hook untuk mengakses Language_Manager.
 *
 * @returns {LanguageContextValue}
 */
export function useLanguage() {
    const context = useContext(LanguageContext);
    if (context == null) {
        throw new Error('useLanguage harus digunakan di dalam LanguageProvider');
    }
    return context;
}
