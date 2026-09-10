import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { LanguageProvider } from '../../context/LanguageContext.jsx';
import { ExperienceSection } from './ExperienceSection.jsx';
import { formatPeriod } from '../../utils/period.js';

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

describe('ExperienceSection', () => {
    afterEach(() => {
        cleanup();
        localStorage.clear();
        vi.clearAllMocks();
    });

    // Tiap entri menampilkan jabatan, perusahaan, periode, dan deskripsi. (Persyaratan 3.2)
    it('menampilkan jabatan, perusahaan, periode (formatPeriod), dan deskripsi tiap entri', () => {
        mockSection({
            data: [
                {
                    id: 'exp-1',
                    jobTitle: { id: 'Pengembang Perangkat Lunak', en: 'Software Developer' },
                    company: 'PT Teknologi Maju',
                    startDate: '2020-01',
                    endDate: '2022-06',
                    description: { id: 'Membangun aplikasi web.', en: 'Built web apps.' },
                },
            ],
        });

        renderWithLanguage(<ExperienceSection />);

        // Bawaan bahasa Indonesia: gunakan nilai 'id'.
        expect(screen.getByText('Pengembang Perangkat Lunak')).toBeInTheDocument();
        expect(screen.getByText('PT Teknologi Maju')).toBeInTheDocument();
        expect(
            screen.getByText(formatPeriod('2020-01', '2022-06', 'id'))
        ).toBeInTheDocument();
        expect(screen.getByText('Membangun aplikasi web.')).toBeInTheDocument();
    });

    // Menampilkan EmptyState saat daftar kosong. (Persyaratan 3.4)
    it('menampilkan EmptyState saat daftar kosong', () => {
        mockSection({ data: [] });

        renderWithLanguage(<ExperienceSection />);

        const status = screen.getByRole('status');
        expect(status).toHaveTextContent(/data belum tersedia/i);
    });
});
