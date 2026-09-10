import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import { ThemeProvider } from '../../context/ThemeContext.jsx';
import { LanguageProvider } from '../../context/LanguageContext.jsx';
import { LanguageToggle } from './LanguageToggle.jsx';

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

describe('LanguageToggle', () => {
    afterEach(() => {
        cleanup();
        localStorage.clear();
    });

    // Verifikasi keberadaan kontrol pengalih bahasa. (Persyaratan 8.1)
    it('menampilkan kontrol pengalih bahasa sebagai tombol', () => {
        renderWithProviders(<LanguageToggle />);

        // Bawaan bahasa Indonesia: label mengajak beralih ke Bahasa Inggris.
        const button = screen.getByRole('button', {
            name: /ganti bahasa ke bahasa inggris/i,
        });
        expect(button).toBeInTheDocument();
        // Teks tombol menampilkan kode bahasa aktif.
        expect(button).toHaveTextContent('id');
    });

    // Mengaktifkan kontrol mengubah bahasa aktif. (Persyaratan 8.2, 8.3)
    it('mengubah bahasa aktif saat tombol diaktifkan', () => {
        renderWithProviders(<LanguageToggle />);

        const button = screen.getByRole('button', {
            name: /ganti bahasa ke bahasa inggris/i,
        });
        fireEvent.click(button);

        // Setelah beralih ke Inggris, label kini mengajak kembali ke Indonesia.
        const switched = screen.getByRole('button', {
            name: /switch language to indonesian/i,
        });
        expect(switched).toBeInTheDocument();
        expect(switched).toHaveTextContent('en');
    });
});
