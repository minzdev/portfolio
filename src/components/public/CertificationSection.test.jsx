import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { LanguageProvider } from '../../context/LanguageContext.jsx';
import { CertificationSection } from './CertificationSection.jsx';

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
 * Mengatur nilai kembalian mock useContentSection untuk mode koleksi.
 *
 * @param {{ data?: *, loading?: boolean, error?: Error|null }} state
 */
function mockSection({ data = null, loading = false, error = null } = {}) {
    useContentSection.mockReturnValue({ data, loading, error, reload: vi.fn() });
}

describe('CertificationSection', () => {
    afterEach(() => {
        cleanup();
        localStorage.clear();
        vi.clearAllMocks();
    });

    // Tiap entri menampilkan nama, lembaga penyelenggara, dan tahun. (Persyaratan 6.2)
    it('menampilkan nama, lembaga penyelenggara, dan tahun tiap entri', () => {
        mockSection({
            data: [
                {
                    id: 'cert-1',
                    name: 'Sertifikasi React Developer',
                    issuer: 'Meta',
                    year: 2023,
                },
            ],
        });

        renderWithLanguage(<CertificationSection />);

        expect(screen.getByText('Sertifikasi React Developer')).toBeInTheDocument();
        expect(screen.getByText('Meta')).toBeInTheDocument();
        expect(screen.getByText('2023')).toBeInTheDocument();
    });
});
