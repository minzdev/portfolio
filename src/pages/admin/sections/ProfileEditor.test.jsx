import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { LanguageProvider } from '../../../context/LanguageContext.jsx';

// Mock contentService agar tidak menyentuh Firestore nyata.
vi.mock('../../../services/contentService.js', () => ({
    getSection: vi.fn(),
    createEntry: vi.fn(),
    updateEntry: vi.fn(),
}));

import {
    getSection,
    createEntry,
    updateEntry,
} from '../../../services/contentService.js';
import { ProfileEditor } from './ProfileEditor.jsx';

/**
 * Merender ProfileEditor terbungkus LanguageProvider.
 *
 * @returns {import('@testing-library/react').RenderResult}
 */
function renderEditor() {
    return render(
        <LanguageProvider>
            <ProfileEditor />
        </LanguageProvider>
    );
}

describe('ProfileEditor', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        getSection.mockResolvedValue(null);
    });

    afterEach(() => {
        cleanup();
        localStorage.clear();
    });

    // Menyediakan kolom dwibahasa untuk ringkasan. (Persyaratan 10.7)
    it('menyediakan kolom ringkasan dwibahasa (id/en)', async () => {
        renderEditor();
        await waitFor(() => {
            expect(screen.getByLabelText(/ringkasan \(indonesia\)/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/ringkasan \(inggris\)/i)).toBeInTheDocument();
        });
    });

    // Menolak simpan saat kolom wajib kosong. (Persyaratan 10.6)
    it('menolak simpan dan menampilkan pesan validasi saat kolom wajib kosong', async () => {
        renderEditor();
        await waitFor(() => screen.getByRole('button', { name: /simpan|save/i }));

        fireEvent.click(screen.getByRole('button', { name: /simpan|save/i }));

        const alerts = await screen.findAllByRole('alert');
        expect(alerts.length).toBeGreaterThan(0);
        expect(createEntry).not.toHaveBeenCalled();
        expect(updateEntry).not.toHaveBeenCalled();
    });

    // Menyimpan entri baru valid via createEntry. (Persyaratan 10.2)
    it('menyimpan entri valid via createEntry', async () => {
        createEntry.mockResolvedValue('main');
        renderEditor();
        await waitFor(() => screen.getByLabelText(/^nama$|^name$/i));

        fireEvent.change(screen.getByLabelText(/^nama$|^name$/i), { target: { value: 'Suparman' } });
        fireEvent.change(screen.getByLabelText(/ringkasan \(indonesia\)/i), { target: { value: 'Ringkasan' } });
        fireEvent.change(screen.getByLabelText(/^email$/i), { target: { value: 'a@b.com' } });
        fireEvent.click(screen.getByRole('button', { name: /simpan|save/i }));

        await waitFor(() => expect(createEntry).toHaveBeenCalledTimes(1));
    });
});
