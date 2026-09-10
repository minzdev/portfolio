import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
    render,
    screen,
    fireEvent,
    waitFor,
    cleanup,
} from '@testing-library/react';

// Mock contentService agar tidak menyentuh Firestore nyata. Mock ini didukung
// oleh sebuah penyimpanan in-memory (`store`) yang memodelkan Content_Store:
// operasi tulis Admin (updateEntry/createEntry) dan pembacaan publik berikutnya
// (getSection) beroperasi pada data yang sama. Dengan demikian refleksi konten
// terbaru dapat diuji tanpa Firebase. (Persyaratan 10.5)
vi.mock('../services/contentService.js', () => {
    /**
     * Penyimpanan in-memory yang memodelkan Content_Store Firestore.
     * Kunci berformat `${collection}/${id}`; nilai adalah data dokumen.
     *
     * @type {Map<string, Record<string, unknown>>}
     */
    const store = new Map();

    return {
        /** @type {Map<string, Record<string, unknown>>} Diekspos agar test dapat menyiapkan/membersihkan state. */
        __store: store,

        // Membaca dokumen tunggal `${sectionId}/main` dari Content_Store.
        getSection: vi.fn(async (sectionId) => {
            const data = store.get(`${sectionId}/main`);
            return data != null ? { ...data } : null;
        }),

        // Membaca seluruh dokumen pada sebuah koleksi.
        listEntries: vi.fn(async (collectionName) => {
            const prefix = `${collectionName}/`;
            return Array.from(store.entries())
                .filter(([key]) => key.startsWith(prefix))
                .map(([key, value]) => ({ id: key.slice(prefix.length), ...value }));
        }),

        // Membuat dokumen baru; mengembalikan id yang dihasilkan.
        createEntry: vi.fn(async (collectionName, data) => {
            const id = `gen-${store.size + 1}`;
            store.set(`${collectionName}/${id}`, { ...data });
            return id;
        }),

        // Memperbarui (merge) dokumen yang sudah ada pada Content_Store.
        updateEntry: vi.fn(async (collectionName, id, data) => {
            const key = `${collectionName}/${id}`;
            store.set(key, { ...(store.get(key) ?? {}), ...data });
        }),

        // Menghapus dokumen dari Content_Store.
        deleteEntry: vi.fn(async (collectionName, id) => {
            store.delete(`${collectionName}/${id}`);
        }),
    };
});

import * as contentService from '../services/contentService.js';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { AboutEditor } from './admin/sections/AboutEditor.jsx';
import { AboutSection } from '../components/public/AboutSection.jsx';

// Feature: portfolio-website
// Integration test refleksi konten terbaru: memverifikasi bahwa ketika Admin
// memperbarui Content_Store melalui editor CMS (AboutEditor), konten terbaru
// tampil pada pemuatan halaman publik berikutnya (AboutSection di-mount ulang,
// meniru "pemuatan halaman berikutnya"). Editor dan tampilan publik berbagi
// satu Content_Store in-memory melalui mock contentService.
// Validates: Requirements 10.5

/** Akses penyimpanan in-memory yang memodelkan Content_Store. */
const { __store: store } = /** @type {{ __store: Map<string, Record<string, unknown>> }} */ (
    /** @type {unknown} */ (contentService)
);

/**
 * Merender AboutEditor (area CMS Admin) terbungkus LanguageProvider.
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

/**
 * Merender AboutSection (halaman publik) terbungkus LanguageProvider.
 * Setiap pemanggilan mewakili satu pemuatan halaman publik baru.
 *
 * @returns {import('@testing-library/react').RenderResult}
 */
function renderPublicAbout() {
    return render(
        <LanguageProvider>
            <AboutSection />
        </LanguageProvider>
    );
}

describe('Refleksi konten terbaru (integration)', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        store.clear();
    });

    afterEach(() => {
        cleanup();
        localStorage.clear();
    });

    it('menampilkan konten yang diperbarui Admin pada pemuatan halaman publik berikutnya (Persyaratan 10.5)', async () => {
        // Content_Store awal: dokumen Tentang Saya berisi narasi lama.
        store.set('about/main', {
            body: { id: 'Narasi lama tentang saya.', en: 'Old about narrative.' },
        });

        // Pemuatan publik pertama menampilkan konten lama dari Content_Store.
        const firstLoad = renderPublicAbout();
        expect(await screen.findByText('Narasi lama tentang saya.')).toBeInTheDocument();
        firstLoad.unmount();

        // Admin membuka editor CMS; editor memuat dokumen yang ada.
        renderEditor();
        const bodyId = await screen.findByLabelText(/narasi \(indonesia\)/i);
        await waitFor(() => expect(bodyId).toHaveValue('Narasi lama tentang saya.'));

        // Admin memperbarui narasi dan menyimpan ke Content_Store.
        fireEvent.change(bodyId, { target: { value: 'Narasi baru tentang saya.' } });
        fireEvent.change(screen.getByLabelText(/narasi \(inggris\)/i), {
            target: { value: 'New about narrative.' },
        });
        fireEvent.click(screen.getByRole('button', { name: /simpan|save/i }));

        // Penyimpanan berhasil: editor menampilkan notifikasi sukses dan
        // Content_Store benar-benar diperbarui melalui updateEntry.
        expect(await screen.findByText(/berhasil disimpan|saved successfully/i)).toBeInTheDocument();
        expect(contentService.updateEntry).toHaveBeenCalledWith('about', 'main', {
            body: { id: 'Narasi baru tentang saya.', en: 'New about narrative.' },
        });
        cleanup();

        // Pemuatan halaman publik BERIKUTNYA (mount baru) menampilkan konten terbaru,
        // bukan konten lama. (Persyaratan 10.5)
        renderPublicAbout();
        expect(await screen.findByText('Narasi baru tentang saya.')).toBeInTheDocument();
        expect(screen.queryByText('Narasi lama tentang saya.')).not.toBeInTheDocument();
    });

    it('selalu mencerminkan pembaruan Admin terkini pada setiap pemuatan publik berikutnya (Persyaratan 10.5)', async () => {
        // Content_Store awal berisi narasi versi pertama.
        store.set('about/main', {
            body: { id: 'Versi satu.', en: 'Version one.' },
        });

        /**
         * Mensimulasikan satu siklus Admin: buka editor, perbarui narasi,
         * simpan, lalu tutup editor.
         *
         * @param {string} value - Narasi baru yang disimpan Admin.
         */
        async function adminUpdate(value) {
            renderEditor();
            const bodyId = await screen.findByLabelText(/narasi \(indonesia\)/i);
            fireEvent.change(bodyId, { target: { value } });
            fireEvent.change(screen.getByLabelText(/narasi \(inggris\)/i), {
                target: { value: 'EN ' + value },
            });
            fireEvent.click(screen.getByRole('button', { name: /simpan|save/i }));
            await screen.findByText(/berhasil disimpan|saved successfully/i);
            cleanup();
        }

        /**
         * Mensimulasikan satu pemuatan halaman publik dan mengembalikan teks
         * narasi yang tampil.
         *
         * @returns {Promise<string>} Narasi yang ditampilkan bagian publik.
         */
        async function publicLoad() {
            renderPublicAbout();
            const heading = await screen.findByRole('heading', { name: /tentang saya|about/i });
            const text = heading.parentElement?.querySelector('p.whitespace-pre-line')?.textContent ?? '';
            cleanup();
            return text;
        }

        // Setiap pembaruan Admin tercermin pada pemuatan publik berikutnya.
        await adminUpdate('Versi dua.');
        expect(await publicLoad()).toBe('Versi dua.');

        await adminUpdate('Versi tiga.');
        expect(await publicLoad()).toBe('Versi tiga.');
    });
});
