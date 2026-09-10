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
import { SkillsEditor } from './SkillsEditor.jsx';

/**
 * Merender SkillsEditor terbungkus LanguageProvider.
 *
 * @returns {import('@testing-library/react').RenderResult}
 */
function renderEditor() {
    return render(
        <LanguageProvider>
            <SkillsEditor />
        </LanguageProvider>
    );
}

describe('SkillsEditor', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        listEntries.mockResolvedValue([]);
    });

    afterEach(() => {
        cleanup();
        localStorage.clear();
    });

    // Menyediakan kolom nama kategori dwibahasa. (Persyaratan 10.7)
    it('menyediakan kolom nama kategori dwibahasa (id/en)', async () => {
        renderEditor();
        await waitFor(() => {
            expect(screen.getByLabelText(/nama kategori \(indonesia\)/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/nama kategori \(inggris\)/i)).toBeInTheDocument();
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

    // Menyimpan entri valid via createEntry. (Persyaratan 10.2)
    it('menyimpan entri valid via createEntry', async () => {
        createEntry.mockResolvedValue('skill-1');
        renderEditor();
        await waitFor(() => screen.getByLabelText(/nama kategori \(inggris\)/i));

        fireEvent.change(screen.getByLabelText(/nama kategori \(inggris\)/i), { target: { value: 'Frontend' } });
        fireEvent.change(screen.getByLabelText(/item|items/i), { target: { value: 'React, Tailwind' } });
        fireEvent.click(screen.getByRole('button', { name: /tambah entri|add entry/i }));

        await waitFor(() => expect(createEntry).toHaveBeenCalledTimes(1));
    });
});
