import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import { ThemeProvider } from '../../context/ThemeContext.jsx';
import { LanguageProvider } from '../../context/LanguageContext.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';

/**
 * Membungkus komponen dengan Provider tema dan bahasa yang dibutuhkan.
 *
 * @param {import('react').ReactNode} ui - Elemen yang akan dirender.
 * @returns {import('@testing-library/react').RenderResult}
 */
function renderWithProviders(ui) {
    return render(
        <ThemeProvider>
            <LanguageProvider>{ui}</LanguageProvider>
        </ThemeProvider>
    );
}

describe('ThemeToggle', () => {
    afterEach(() => {
        cleanup();
        localStorage.clear();
        document.documentElement.classList.remove('dark');
    });

    // Verifikasi keberadaan kontrol pengalih tema. (Persyaratan 7.1)
    it('menampilkan kontrol pengalih tema sebagai tombol', () => {
        renderWithProviders(<ThemeToggle />);

        // Bawaan tema terang: label mengajak beralih ke tema gelap (bahasa Indonesia bawaan).
        const button = screen.getByRole('button', {
            name: /beralih ke tema gelap/i,
        });
        expect(button).toBeInTheDocument();
    });

    // Mengaktifkan kontrol mengubah tema aktif. (Persyaratan 7.2)
    it('mengubah label tema saat tombol diaktifkan', () => {
        renderWithProviders(<ThemeToggle />);

        const button = screen.getByRole('button', {
            name: /beralih ke tema gelap/i,
        });
        fireEvent.click(button);

        // Setelah beralih ke gelap, label kini mengajak kembali ke terang.
        expect(
            screen.getByRole('button', { name: /beralih ke tema terang/i })
        ).toBeInTheDocument();
    });
});
