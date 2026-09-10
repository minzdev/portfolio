import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { LanguageProvider } from '../../context/LanguageContext.jsx';
import { ProfileHeader } from './ProfileHeader.jsx';

// Mock hook pengambilan data agar state { data, loading, error } dapat dikontrol.
vi.mock('../../hooks/useContentSection.js', () => ({
    useContentSection: vi.fn(),
}));

import { useContentSection } from '../../hooks/useContentSection.js';

/**
 * Membungkus komponen dengan Provider bahasa yang dibutuhkan.
 *
 * @param {import('react').ReactNode} ui - Elemen yang akan dirender.
 * @returns {import('@testing-library/react').RenderResult}
 */
function renderWithLanguage(ui) {
    return render(<LanguageProvider>{ui}</LanguageProvider>);
}

/**
 * Mengatur nilai kembalian mock useContentSection untuk mode 'doc'.
 *
 * @param {{ data?: *, loading?: boolean, error?: Error|null }} state
 */
function mockSection({ data = null, loading = false, error = null } = {}) {
    useContentSection.mockReturnValue({ data, loading, error, reload: vi.fn() });
}

describe('ProfileHeader', () => {
    afterEach(() => {
        cleanup();
        localStorage.clear();
        vi.clearAllMocks();
    });

    // Menampilkan nama, ringkasan, lokasi, telepon, dan email. (Persyaratan 1.3)
    it('menampilkan nama, ringkasan, lokasi, telepon, dan email', () => {
        mockSection({
            data: {
                name: 'Budi Santoso',
                summary: { id: 'Ringkasan Indonesia', en: 'English summary' },
                contact: {
                    location: 'Jakarta, Indonesia',
                    phone: '+62 812 3456 7890',
                    email: 'budi@example.com',
                },
            },
        });

        renderWithLanguage(<ProfileHeader />);

        expect(screen.getByText('Budi Santoso')).toBeInTheDocument();
        // Bawaan bahasa Indonesia: gunakan nilai 'id'.
        expect(screen.getByText('Ringkasan Indonesia')).toBeInTheDocument();
        expect(screen.getByText('Jakarta, Indonesia')).toBeInTheDocument();
        expect(screen.getByText('+62 812 3456 7890')).toBeInTheDocument();
        expect(screen.getByText('budi@example.com')).toBeInTheDocument();
    });

    // Email disajikan sebagai tautan mailto:. (Persyaratan 1.3)
    it('menyajikan email sebagai tautan mailto:', () => {
        mockSection({
            data: {
                name: 'Budi Santoso',
                contact: { email: 'budi@example.com' },
            },
        });

        renderWithLanguage(<ProfileHeader />);

        const link = screen.getByRole('link', { name: 'budi@example.com' });
        expect(link).toHaveAttribute('href', 'mailto:budi@example.com');
    });

    // TIDAK menampilkan foto/avatar pribadi di mana pun. (Persyaratan 1.4)
    it('tidak merender elemen gambar apa pun', () => {
        mockSection({
            data: {
                name: 'Budi Santoso',
                summary: { id: 'Ringkasan', en: 'Summary' },
                contact: {
                    location: 'Jakarta',
                    phone: '+62 812',
                    email: 'budi@example.com',
                },
            },
        });

        const { container } = renderWithLanguage(<ProfileHeader />);

        expect(container.querySelector('img')).toBeNull();
        expect(screen.queryByRole('img')).toBeNull();
    });
});
