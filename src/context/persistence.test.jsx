import { describe, it, expect, afterEach } from 'vitest';
import { renderHook, act, cleanup } from '@testing-library/react';
import fc from 'fast-check';
import { ThemeProvider, useTheme, THEME_STORAGE_KEY } from './ThemeContext.jsx';
import {
    LanguageProvider,
    useLanguage,
    LANGUAGE_STORAGE_KEY,
} from './LanguageContext.jsx';
import { THEME_VALUES, LANGUAGE_VALUES } from '../utils/constants.js';

// Feature: portfolio-website, Property 5: Untuk setiap nilai preferensi valid (tema `light`/`dark` atau bahasa `id`/`en`), menyimpan preferensi ke `localStorage` lalu menginisialisasi ulang manager terkait menghasilkan preferensi aktif yang sama dengan nilai yang disimpan.
// Validates: Requirements 7.3, 7.4, 8.4, 8.5
describe('Persistensi preferensi - Property 5: Persistensi preferensi adalah round-trip', () => {
    // Bersihkan state global antar iterasi agar setiap eksekusi independen:
    // localStorage menyimpan preferensi, dan kelas `dark` menempel di root.
    function resetGlobalState() {
        cleanup();
        localStorage.clear();
        document.documentElement.classList.remove('dark');
    }

    afterEach(() => {
        resetGlobalState();
    });

    it('menyimpan tema lalu menginisialisasi ulang menghasilkan tema aktif yang sama', () => {
        fc.assert(
            fc.property(fc.constantFrom(...THEME_VALUES), (savedTheme) => {
                // Iterasi independen: mulai dari keadaan bersih.
                resetGlobalState();

                // Manager pertama: ubah preferensi ke nilai yang akan disimpan.
                // useTheme hanya mengekspos toggleTheme, jadi toggle sekali bila
                // nilai awal (default `light` saat storage kosong) berbeda dari
                // nilai target — efek penyimpanan ke localStorage tetap berjalan.
                const wrapper = ({ children }) => (
                    <ThemeProvider>{children}</ThemeProvider>
                );
                const first = renderHook(() => useTheme(), { wrapper });
                if (first.result.current.theme !== savedTheme) {
                    act(() => {
                        first.result.current.toggleTheme();
                    });
                }
                expect(first.result.current.theme).toBe(savedTheme);
                // Preferensi tertulis ke localStorage.
                expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe(savedTheme);

                // Simulasikan menutup aplikasi: lepas manager pertama.
                cleanup();

                // Inisialisasi ulang manager dari localStorage yang persisten.
                const second = renderHook(() => useTheme(), { wrapper });

                // Round-trip: preferensi aktif sama dengan nilai yang disimpan.
                expect(second.result.current.theme).toBe(savedTheme);
            }),
            { numRuns: 100 }
        );
    });

    it('menyimpan bahasa lalu menginisialisasi ulang menghasilkan bahasa aktif yang sama', () => {
        fc.assert(
            fc.property(fc.constantFrom(...LANGUAGE_VALUES), (savedLanguage) => {
                // Iterasi independen: mulai dari keadaan bersih.
                resetGlobalState();

                // Manager pertama: ubah preferensi ke nilai yang akan disimpan.
                const wrapper = ({ children }) => (
                    <LanguageProvider>{children}</LanguageProvider>
                );
                const first = renderHook(() => useLanguage(), { wrapper });
                act(() => {
                    first.result.current.setLanguage(savedLanguage);
                });
                expect(first.result.current.language).toBe(savedLanguage);
                // Preferensi tertulis ke localStorage.
                expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe(savedLanguage);

                // Simulasikan menutup aplikasi: lepas manager pertama.
                cleanup();

                // Inisialisasi ulang manager dari localStorage yang persisten.
                const second = renderHook(() => useLanguage(), { wrapper });

                // Round-trip: preferensi aktif sama dengan nilai yang disimpan.
                expect(second.result.current.language).toBe(savedLanguage);
            }),
            { numRuns: 100 }
        );
    });
});
