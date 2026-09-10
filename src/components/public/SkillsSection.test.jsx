import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { LanguageProvider } from '../../context/LanguageContext.jsx';
import { SkillsSection } from './SkillsSection.jsx';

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

describe('SkillsSection', () => {
    afterEach(() => {
        cleanup();
        localStorage.clear();
        vi.clearAllMocks();
    });

    // Menampilkan EmptyState saat tidak ada data keahlian. (Persyaratan 4.3)
    it('menampilkan EmptyState saat tidak ada data keahlian', () => {
        mockSection({ data: [] });

        renderWithLanguage(<SkillsSection />);

        const status = screen.getByRole('status');
        expect(status).toHaveTextContent(/data belum tersedia/i);
    });

    // Menampilkan nama kategori dan item saat data tersedia. (Persyaratan 4.3)
    it('menampilkan nama kategori dan daftar item saat data tersedia', () => {
        mockSection({
            data: [
                {
                    id: 'cat-1',
                    order: 1,
                    categoryName: { id: 'Bahasa Pemrograman', en: 'Programming Languages' },
                    items: ['JavaScript', 'Python'],
                },
            ],
        });

        renderWithLanguage(<SkillsSection />);

        // Bawaan bahasa Indonesia: gunakan nilai 'id'.
        expect(screen.getByText('Bahasa Pemrograman')).toBeInTheDocument();
        expect(screen.getByText('JavaScript')).toBeInTheDocument();
        expect(screen.getByText('Python')).toBeInTheDocument();
    });
});
