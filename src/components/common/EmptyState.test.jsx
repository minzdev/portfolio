import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import { LanguageProvider } from '../../context/LanguageContext.jsx';
import { LanguageToggle } from './LanguageToggle.jsx';
import { EmptyState } from './EmptyState.jsx';

/**
 * Membungkus komponen dengan Provider bahasa yang dibutuhkan.
 *
 * @param {import('react').ReactNode} ui - Elemen yang akan dirender.
 * @returns {import('@testing-library/react').RenderResult}
 */
function renderWithLanguage(ui) {
    return render(<LanguageProvider>{ui}</LanguageProvider>);
}

describe('EmptyState', () => {
    afterEach(() => {
        cleanup();
        localStorage.clear();
    });

    // Pesan bawaan sesuai bahasa aktif Indonesia. (Persyaratan 3.4, 4.3)
    it('menampilkan pesan bawaan "data belum tersedia" dalam Bahasa Indonesia', () => {
        renderWithLanguage(<EmptyState />);

        const status = screen.getByRole('status');
        expect(status).toHaveTextContent(/data belum tersedia/i);
    });

    // Pesan bawaan mengikuti bahasa aktif Inggris. (Persyaratan 3.4, 4.3)
    it('menampilkan pesan bawaan dalam Bahasa Inggris saat bahasa aktif diubah', () => {
        renderWithLanguage(
            <>
                <LanguageToggle />
                <EmptyState />
            </>
        );

        fireEvent.click(
            screen.getByRole('button', { name: /ganti bahasa ke bahasa inggris/i })
        );

        expect(screen.getByRole('status')).toHaveTextContent(/data is not available yet/i);
    });

    // Menimpa pesan bawaan dengan string. (Persyaratan 3.4, 4.3)
    it('menampilkan pesan kustom berupa string', () => {
        renderWithLanguage(<EmptyState message="Belum ada pengalaman kerja." />);

        expect(screen.getByRole('status')).toHaveTextContent('Belum ada pengalaman kerja.');
    });

    // Menimpa pesan bawaan dengan LocalizedText sesuai bahasa aktif. (Persyaratan 3.4, 4.3, 8.7)
    it('menampilkan pesan kustom LocalizedText sesuai bahasa aktif', () => {
        renderWithLanguage(
            <EmptyState message={{ id: 'Tidak ada keahlian.', en: 'No skills.' }} />
        );

        // Bawaan bahasa Indonesia.
        expect(screen.getByRole('status')).toHaveTextContent('Tidak ada keahlian.');
    });
});
