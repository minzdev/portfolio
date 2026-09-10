import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { LanguageProvider } from '../../context/LanguageContext.jsx';
import { AboutSection } from './AboutSection.jsx';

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

describe('AboutSection', () => {
    afterEach(() => {
        cleanup();
        localStorage.clear();
        vi.clearAllMocks();
    });

    // Menampilkan narasi body pada bahasa aktif. (Persyaratan 2.1, 2.2)
    it('menampilkan narasi body pada bahasa aktif Indonesia', () => {
        mockSection({
            data: { body: { id: 'Narasi tentang saya.', en: 'About me narrative.' } },
        });

        renderWithLanguage(<AboutSection />);

        // Bawaan bahasa Indonesia: gunakan nilai 'id'.
        expect(screen.getByText('Narasi tentang saya.')).toBeInTheDocument();
    });
});
