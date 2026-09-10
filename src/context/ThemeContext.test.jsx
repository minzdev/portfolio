import { describe, it, expect, afterEach } from 'vitest';
import { renderHook, act, cleanup } from '@testing-library/react';
import fc from 'fast-check';
import { ThemeProvider, useTheme, THEME_STORAGE_KEY } from './ThemeContext.jsx';
import { THEME_VALUES } from '../utils/constants.js';

// Feature: portfolio-website, Property 4: Untuk setiap tema awal (`light` atau `dark`), satu kali toggle menghasilkan tema yang berbeda dari awal, dan dua kali toggle mengembalikan tema ke nilai awal.
// Validates: Requirements 7.2
describe('ThemeContext.toggleTheme - Property 4: Pengalih tema bersifat involusi', () => {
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

    it('satu toggle mengubah tema dan dua toggle mengembalikan ke tema awal', () => {
        fc.assert(
            fc.property(fc.constantFrom(...THEME_VALUES), (initialTheme) => {
                // Iterasi independen: mulai dari keadaan bersih dan tetapkan
                // tema awal melalui localStorage agar provider menginisialisasi
                // dari nilai tersebut.
                resetGlobalState();
                localStorage.setItem(THEME_STORAGE_KEY, initialTheme);

                const wrapper = ({ children }) => (
                    <ThemeProvider>{children}</ThemeProvider>
                );
                const { result } = renderHook(() => useTheme(), { wrapper });

                // Tema awal sesuai nilai yang ditetapkan.
                expect(result.current.theme).toBe(initialTheme);

                // (a) Satu kali toggle menghasilkan tema berbeda dari awal.
                act(() => {
                    result.current.toggleTheme();
                });
                const afterOne = result.current.theme;
                expect(afterOne).not.toBe(initialTheme);
                expect(THEME_VALUES).toContain(afterOne);

                // (b) Dua kali toggle mengembalikan tema ke nilai awal.
                act(() => {
                    result.current.toggleTheme();
                });
                expect(result.current.theme).toBe(initialTheme);
            }),
            { numRuns: 100 }
        );
    });
});
