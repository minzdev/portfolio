import { describe, it, expect, afterEach } from 'vitest';
import { renderHook, cleanup } from '@testing-library/react';
import { ThemeProvider, useTheme, THEME_STORAGE_KEY } from './ThemeContext.jsx';
import {
    LanguageProvider,
    useLanguage,
    LANGUAGE_STORAGE_KEY,
} from './LanguageContext.jsx';
import { DEFAULT_THEME, DEFAULT_LANGUAGE } from '../utils/constants.js';

// Feature: portfolio-website
// Unit test default tema/bahasa saat localStorage kosong atau tidak valid.
// Validates: Requirements 7.5, 8.6

// Bersihkan state global antar pengujian agar setiap kasus independen:
// localStorage menyimpan preferensi, dan kelas `dark` menempel di root.
function resetGlobalState() {
    cleanup();
    localStorage.clear();
    document.documentElement.classList.remove('dark');
}

describe('Tema bawaan saat localStorage kosong atau tidak valid (Persyaratan 7.5)', () => {
    afterEach(() => {
        resetGlobalState();
    });

    const wrapper = ({ children }) => <ThemeProvider>{children}</ThemeProvider>;

    it('menerapkan tema bawaan `light` saat localStorage kosong', () => {
        // Tidak ada preferensi tersimpan: provider harus memakai tema bawaan.
        resetGlobalState();

        const { result } = renderHook(() => useTheme(), { wrapper });

        expect(result.current.theme).toBe(DEFAULT_THEME);
        expect(result.current.theme).toBe('light');
    });

    it('menerapkan tema bawaan `light` saat nilai localStorage tidak valid', () => {
        // Nilai sampah pada kunci tema harus diabaikan dan kembali ke bawaan.
        resetGlobalState();
        localStorage.setItem(THEME_STORAGE_KEY, 'nilai-tema-tidak-valid');

        const { result } = renderHook(() => useTheme(), { wrapper });

        expect(result.current.theme).toBe(DEFAULT_THEME);
        expect(result.current.theme).toBe('light');
    });
});

describe('Bahasa bawaan saat localStorage kosong atau tidak valid (Persyaratan 8.6)', () => {
    afterEach(() => {
        resetGlobalState();
    });

    const wrapper = ({ children }) => (
        <LanguageProvider>{children}</LanguageProvider>
    );

    it('menerapkan bahasa bawaan `id` saat localStorage kosong', () => {
        // Tidak ada preferensi tersimpan: provider harus memakai bahasa bawaan.
        resetGlobalState();

        const { result } = renderHook(() => useLanguage(), { wrapper });

        expect(result.current.language).toBe(DEFAULT_LANGUAGE);
        expect(result.current.language).toBe('id');
    });

    it('menerapkan bahasa bawaan `id` saat nilai localStorage tidak valid', () => {
        // Nilai sampah pada kunci bahasa harus diabaikan dan kembali ke bawaan.
        resetGlobalState();
        localStorage.setItem(LANGUAGE_STORAGE_KEY, 'nilai-bahasa-tidak-valid');

        const { result } = renderHook(() => useLanguage(), { wrapper });

        expect(result.current.language).toBe(DEFAULT_LANGUAGE);
        expect(result.current.language).toBe('id');
    });
});
