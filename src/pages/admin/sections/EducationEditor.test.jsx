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
import { EducationEditor } from './EducationEditor.jsx';

/**
 * Merender EducationEditor terbungkus LanguageProvider.
 *
 * @returns {import('@testing-library/react').RenderResult}
 */
function renderEditor() {
    return render(
        <LanguageProvider>
            <EducationEditor />
        </LanguageProvider>
    );
}

describe('EducationEditor', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        listEntries.mockResolvedValue([]);
    });

    afterEach(() => {
        cleanup();
        localStorage.clear();
    });

    // Menyediakan kolom program studi dwibahasa. (Persyaratan 10.7)
    it('menyediakan kolom program dwibahasa (id/en)', async () => {
        renderEditor();
        await waitFor(() => {
            expect(screen.getByLabelText(/program \(indonesia\)/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/program \(inggris\)/i)).toBeInTheDocument();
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
        createEntry.mockResolvedValue('edu-1');
        renderEditor();
        await waitFor(() => screen.getByLabelText(/program \(inggris\)/i));

        fireEvent.change(screen.getByLabelText(/^institusi$|^institution$/i), { target: { value: 'Universitas X' } });
        fireEvent.change(screen.getByLabelText(/program \(inggris\)/i), { target: { value: 'Information Technology' } });
        fireEvent.change(screen.getByLabelText(/tanggal mulai/i), { target: { value: '2016-08' } });
        fireEvent.click(screen.getByRole('button', { name: /tambah entri|add entry/i }));

        await waitFor(() => expect(createEntry).toHaveBeenCalledTimes(1));
    });
});
