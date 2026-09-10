import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { LanguageProvider } from '../../context/LanguageContext.jsx';
import { EducationSection } from './EducationSection.jsx';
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

describe('EducationSection', () => {
    afterEach(() => {
        cleanup();
        localStorage.clear();
        vi.clearAllMocks();
    });

    // Tiap entri menampilkan institusi, program, dan periode. (Persyaratan 5.2)
    it('menampilkan institusi, program, dan periode (formatPeriod) tiap entri', () => {
        mockSection({
            data: [
                {
                    id: 'edu-1',
                    institution: 'Universitas Indonesia',
                    program: { id: 'Teknik Informatika', en: 'Computer Science' },
                    startDate: '2016-08',
                    endDate: '2020-07',
                },
            ],
        });

        renderWithLanguage(<EducationSection />);

        expect(screen.getByText('Universitas Indonesia')).toBeInTheDocument();
        // Bawaan bahasa Indonesia: gunakan nilai 'id'.
        expect(screen.getByText('Teknik Informatika')).toBeInTheDocument();
        expect(
            screen.getByText(formatPeriod('2016-08', '2020-07', 'id'))
        ).toBeInTheDocument();
    });
});
