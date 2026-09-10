import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { LanguageProvider } from '../../../context/LanguageContext.jsx';

// Mock contentService agar tidak menyentuh Firestore nyata.
vi.mock('../../../services/contentService.js', () => ({
    listEntries: vi.fn(),
    createEntry: vi.fn(),
    updateEntry: vi.fn(),
    deleteEntry: vi.fn(),
}));

import {
    listEntries,
    createEntry,
} from '../../../services/contentService.js';
import { CertificationEditor } from './CertificationEditor.jsx';

/**
 * Merender CertificationEditor terbungkus LanguageProvider.
 *
 * @returns {import('@testing-library/react').RenderResult}
 */
function renderEditor() {
    return render(
        <LanguageProvider>
            <CertificationEditor />
        </LanguageProvider>
    );
}

describe('CertificationEditor', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        listEntries.mockResolvedValue([]);
    });

    afterEach(() => {
        cleanup();
        localStorage.clear();
    });

    // Menyediakan kolom nama, lembaga, dan tahun. (Persyaratan 10.1)
    it('menyediakan kolom nama, lembaga penerbit, dan tahun', async () => {
        renderEditor();
        await waitFor(() => {
            expect(screen.getByLabelText(/^nama$|^name$/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/lembaga penerbit|issuer/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/^tahun$|^year$/i)).toBeInTheDocument();
        });
    });

    // Menolak simpan saat kolom wajib kosong. (Persyaratan 10.6)
    it('menolak simpan saat kolom wajib kosong', async () => {
        renderEditor();
        await waitFor(() => screen.getByRole('button', { name: /tambah entri|add entry/i }));

        fireEvent.click(screen.getByRole('button', { name: /tambah entri|add entry/i }));

        const alerts = await screen.findAllByRole('alert');
        expect(alerts.length).toBeGreaterThan(0);
        expect(createEntry).not.toHaveBeenCalled();
    });

    // Menyimpan entri baru valid via createEntry. (Persyaratan 10.2)
    it('menyimpan entri valid via createEntry', async () => {
        createEntry.mockResolvedValue('cert-1');
        renderEditor();
        await waitFor(() => screen.getByLabelText(/^nama$|^name$/i));

        fireEvent.change(screen.getByLabelText(/^nama$|^name$/i), { target: { value: 'Junior Web Developer' } });
        fireEvent.change(screen.getByLabelText(/lembaga penerbit|issuer/i), { target: { value: 'BNSP' } });
        fireEvent.change(screen.getByLabelText(/^tahun$|^year$/i), { target: { value: '2023' } });
        fireEvent.click(screen.getByRole('button', { name: /tambah entri|add entry/i }));

        await waitFor(() => expect(createEntry).toHaveBeenCalledTimes(1));
    });
});
