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
import { AboutEditor } from './AboutEditor.jsx';

/**
 * Merender AboutEditor terbungkus LanguageProvider.
 *
 * @returns {import('@testing-library/react').RenderResult}
 */
function renderEditor() {
    return render(
        <LanguageProvider>
            <AboutEditor />
        </LanguageProvider>
    );
}

describe('AboutEditor', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        getSection.mockResolvedValue(null);
    });

    afterEach(() => {
        cleanup();
        localStorage.clear();
    });

    // Menyediakan kolom narasi dwibahasa. (Persyaratan 10.7)
    it('menyediakan kolom narasi dwibahasa (id/en)', async () => {
        renderEditor();
        await waitFor(() => {
            expect(screen.getByLabelText(/narasi \(indonesia\)/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/narasi \(inggris\)/i)).toBeInTheDocument();
        });
    });

    // Menolak simpan saat kolom wajib kosong. (Persyaratan 10.6)
    it('menolak simpan dan menampilkan pesan validasi saat narasi kosong', async () => {
        renderEditor();
        await waitFor(() => screen.getByRole('button', { name: /simpan|save/i }));

        fireEvent.click(screen.getByRole('button', { name: /simpan|save/i }));

        const alerts = await screen.findAllByRole('alert');
        expect(alerts.length).toBeGreaterThan(0);
        expect(createEntry).not.toHaveBeenCalled();
        expect(updateEntry).not.toHaveBeenCalled();
    });

    // Menyimpan entri valid via createEntry. (Persyaratan 10.2)
    it('menyimpan entri valid via createEntry', async () => {
        createEntry.mockResolvedValue('main');
        renderEditor();
        await waitFor(() => screen.getByLabelText(/narasi \(indonesia\)/i));

        fireEvent.change(screen.getByLabelText(/narasi \(indonesia\)/i), { target: { value: 'Tentang saya' } });
        fireEvent.click(screen.getByRole('button', { name: /simpan|save/i }));

        await waitFor(() => expect(createEntry).toHaveBeenCalledTimes(1));
    });
});
