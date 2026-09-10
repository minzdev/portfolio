import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock modul Firestore SDK agar tidak ada panggilan jaringan nyata.
// Setiap fungsi dibungkus vi.fn() sehingga dapat diperiksa pemanggilannya.
vi.mock('firebase/firestore', () => ({
    doc: vi.fn(),
    getDoc: vi.fn(),
    collection: vi.fn(),
    getDocs: vi.fn(),
    addDoc: vi.fn(),
    updateDoc: vi.fn(),
    deleteDoc: vi.fn(),
}));

// Mock modul ../firebase.js secara penuh agar inisialisasi Firebase nyata
// (initializeApp, import.meta.env, dst.) tidak dijalankan saat pengujian.
vi.mock('../firebase.js', () => ({
    db: { __type: 'mock-firestore' },
    auth: { __type: 'mock-auth' },
    app: { __type: 'mock-app' },
}));

import {
    doc,
    getDoc,
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
} from 'firebase/firestore';
import { db } from '../firebase.js';
import {
    getSection,
    listEntries,
    createEntry,
    updateEntry,
    deleteEntry,
} from './contentService.js';

describe('contentService - integrasi dengan Firestore (mock SDK)', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getSection', () => {
        it('mengembalikan data dokumen ketika dokumen ada (Persyaratan 1.2)', async () => {
            const ref = { __ref: 'profile/main' };
            const data = { name: 'Budi', title: 'Engineer' };
            doc.mockReturnValue(ref);
            getDoc.mockResolvedValue({
                exists: () => true,
                data: () => data,
            });

            const result = await getSection('profile');

            // Referensi dokumen dibangun dari koleksi `profile` dan doc `main`.
            expect(doc).toHaveBeenCalledWith(db, 'profile', 'main');
            expect(getDoc).toHaveBeenCalledWith(ref);
            expect(result).toEqual(data);
        });

        it('mengembalikan null ketika dokumen tidak ada (Persyaratan 1.2)', async () => {
            doc.mockReturnValue({ __ref: 'about/main' });
            getDoc.mockResolvedValue({
                exists: () => false,
                data: () => {
                    throw new Error('data() tidak boleh dipanggil saat dokumen tidak ada');
                },
            });

            const result = await getSection('about');

            expect(result).toBeNull();
        });
    });

    describe('listEntries', () => {
        it('mengembalikan array dokumen yang masing-masing menyertakan id (Persyaratan 10.5)', async () => {
            const collectionRef = { __collection: 'experience' };
            collection.mockReturnValue(collectionRef);
            getDocs.mockResolvedValue({
                docs: [
                    { id: 'a1', data: () => ({ role: 'Dev' }) },
                    { id: 'b2', data: () => ({ role: 'Lead' }) },
                ],
            });

            const result = await listEntries('experience');

            expect(collection).toHaveBeenCalledWith(db, 'experience');
            expect(getDocs).toHaveBeenCalledWith(collectionRef);
            expect(result).toEqual([
                { id: 'a1', role: 'Dev' },
                { id: 'b2', role: 'Lead' },
            ]);
        });

        it('mengembalikan array kosong ketika koleksi tidak memiliki dokumen (Persyaratan 10.5)', async () => {
            collection.mockReturnValue({ __collection: 'skills' });
            getDocs.mockResolvedValue({ docs: [] });

            const result = await listEntries('skills');

            expect(result).toEqual([]);
        });
    });

    describe('createEntry', () => {
        it('memanggil addDoc dan mengembalikan id dokumen baru (Persyaratan 10.2)', async () => {
            const collectionRef = { __collection: 'experience' };
            const payload = { role: 'Engineer', company: 'Acme' };
            collection.mockReturnValue(collectionRef);
            addDoc.mockResolvedValue({ id: 'new-id-123' });

            const result = await createEntry('experience', payload);

            expect(collection).toHaveBeenCalledWith(db, 'experience');
            expect(addDoc).toHaveBeenCalledWith(collectionRef, payload);
            expect(result).toBe('new-id-123');
        });
    });

    describe('updateEntry', () => {
        it('memanggil updateDoc dengan referensi dokumen dan data yang benar (Persyaratan 10.3)', async () => {
            const ref = { __ref: 'experience/xyz' };
            const payload = { role: 'Senior Engineer' };
            doc.mockReturnValue(ref);
            updateDoc.mockResolvedValue(undefined);

            await updateEntry('experience', 'xyz', payload);

            expect(doc).toHaveBeenCalledWith(db, 'experience', 'xyz');
            expect(updateDoc).toHaveBeenCalledWith(ref, payload);
        });
    });

    describe('deleteEntry', () => {
        it('memanggil deleteDoc dengan referensi dokumen yang benar (Persyaratan 10.4)', async () => {
            const ref = { __ref: 'experience/xyz' };
            doc.mockReturnValue(ref);
            deleteDoc.mockResolvedValue(undefined);

            await deleteEntry('experience', 'xyz');

            expect(doc).toHaveBeenCalledWith(db, 'experience', 'xyz');
            expect(deleteDoc).toHaveBeenCalledWith(ref);
        });
    });
});
