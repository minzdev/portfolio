import { render, screen, within, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import { ThemeProvider } from '../../context/ThemeContext.jsx';
import { LanguageProvider } from '../../context/LanguageContext.jsx';
import { NavBar } from './NavBar.jsx';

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

/**
 * Daftar Bagian_Konten yang harus dapat dinavigasi melalui anchor.
 *
 * @type {ReadonlyArray<string>}
 */
const SECTION_IDS = ['profile', 'about', 'experience', 'skills', 'education', 'certifications'];

describe('NavBar', () => {
    afterEach(() => {
        cleanup();
        localStorage.clear();
        document.documentElement.classList.remove('dark');
    });

    // Verifikasi navigasi anchor ke setiap Bagian_Konten. (Persyaratan 11.2)
    it('menyediakan tautan navigasi anchor ke setiap Bagian_Konten', () => {
        renderWithProviders(<NavBar />);

        const nav = screen.getByRole('navigation');
        const hrefs = within(nav)
            .getAllByRole('link')
            .map((link) => link.getAttribute('href'));

        for (const id of SECTION_IDS) {
            expect(hrefs).toContain(`#${id}`);
        }
    });

    // Verifikasi kontrol tema tersedia pada navigasi. (Persyaratan 7.1)
    it('menyertakan kontrol pengalih tema', () => {
        renderWithProviders(<NavBar />);

        expect(
            screen.getByRole('button', { name: /beralih ke tema gelap/i })
        ).toBeInTheDocument();
    });

    // Verifikasi kontrol bahasa tersedia pada navigasi. (Persyaratan 8.1)
    it('menyertakan kontrol pengalih bahasa', () => {
        renderWithProviders(<NavBar />);

        expect(
            screen.getByRole('button', { name: /ganti bahasa ke bahasa inggris/i })
        ).toBeInTheDocument();
    });

    // Label navigasi mengikuti bahasa aktif. (Persyaratan 8.2, 8.3, 11.2)
    it('memperbarui label navigasi mengikuti bahasa aktif', () => {
        renderWithProviders(<NavBar />);

        // Bawaan bahasa Indonesia.
        expect(screen.getByRole('link', { name: 'Tentang Saya' })).toBeInTheDocument();

        // Beralih ke Bahasa Inggris.
        fireEvent.click(
            screen.getByRole('button', { name: /ganti bahasa ke bahasa inggris/i })
        );

        expect(screen.getByRole('link', { name: 'About' })).toBeInTheDocument();
    });
});
