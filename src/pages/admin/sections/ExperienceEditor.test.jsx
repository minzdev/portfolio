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
import { ExperienceEditor } from './ExperienceEditor.jsx';

/**
 * Merender ExperienceEditor terbungkus LanguageProvider.
 *
 * @returns {import('@testing-library/react').RenderResult}
 */
function renderEditor() {
    return render(
        <LanguageProvider>
            <ExperienceEditor />
        </LanguageProvider>
    );
}

describe('ExperienceEditor', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        listEntries.mockResolvedValue([]);
    });

    afterEach(() => {
        cleanup();
        localStorage.clear();
    });

    // Menyediakan kolom dwibahasa untuk jabatan dan deskripsi. (Persyaratan 10.7)
    it('menyediakan kolom jabatan dan deskripsi dwibahasa (id/en)', async () => {
        renderEditor();
        await waitFor(() => {
            expect(screen.getByLabelText(/jabatan \(indonesia\)/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/jabatan \(inggris\)/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/deskripsi \(indonesia\)/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/deskripsi \(inggris\)/i)).toBeInTheDocument();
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
        createEntry.mockResolvedValue('exp-1');
        renderEditor();
        await waitFor(() => screen.getByLabelText(/jabatan \(inggris\)/i));

        fireEvent.change(screen.getByLabelText(/jabatan \(inggris\)/i), { target: { value: 'Developer' } });
        fireEvent.change(screen.getByLabelText(/^perusahaan$|^company$/i), { target: { value: 'PT Maju' } });
        fireEvent.change(screen.getByLabelText(/tanggal mulai/i), { target: { value: '2020-01' } });
        fireEvent.change(screen.getByLabelText(/deskripsi \(inggris\)/i), { target: { value: 'Built apps' } });
        fireEvent.click(screen.getByRole('button', { name: /tambah entri|add entry/i }));

        await waitFor(() => expect(createEntry).toHaveBeenCalledTimes(1));
    });
});
