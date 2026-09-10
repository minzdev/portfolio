/**
 * Lapisan akses data konten (Data Access Layer) yang membungkus Firestore SDK.
 *
 * Modul ini menjadi satu-satunya titik akses ke `Content_Store` sehingga
 * komponen tidak memanggil Firestore secara langsung. Hal ini memudahkan
 * pengujian dan penggantian implementasi. (Persyaratan 1.2, 10.2, 10.3, 10.4, 10.5)
 */

import {
    doc,
    getDoc,
    setDoc,
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
} from 'firebase/firestore';
import { db } from '../firebase.js';

/** Id dokumen tunggal untuk bagian yang dipetakan ke satu dokumen (mis. `profile/main`). */
const SINGLE_DOC_ID = 'main';

/**
 * Membaca satu dokumen bagian (single-doc) dari Content_Store.
 *
 * Bagian seperti `profile` dan `about` dipetakan ke satu dokumen dengan id
 * `main` (mis. `profile/main`). Fungsi menerima path koleksi (mis. `profile`)
 * lalu membaca dokumen `main` di dalamnya. (Persyaratan 1.2)
 *
 * @param {string} sectionId - Nama path koleksi bagian (mis. `profile`, `about`).
 * @returns {Promise<import('firebase/firestore').DocumentData|null>} Data dokumen tanpa kolom `id`, atau null bila tidak ada.
 */
export async function getSection(sectionId) {
    const ref = doc(db, sectionId, SINGLE_DOC_ID);
    const snapshot = await getDoc(ref);

    if (!snapshot.exists()) {
        return null;
    }

    return snapshot.data();
}

/**
 * Membaca seluruh dokumen pada sebuah koleksi.
 *
 * Setiap objek hasil menyertakan kolom `id` dari dokumen Firestore.
 * (Persyaratan 1.2, 10.5)
 *
 * @param {string} collectionName - Nama koleksi (mis. `experience`, `skills`).
 * @returns {Promise<import('firebase/firestore').DocumentData[]>} Daftar dokumen, masing-masing menyertakan `id`.
 */
export async function listEntries(collectionName) {
    const snapshot = await getDocs(collection(db, collectionName));

    return snapshot.docs.map((entry) => ({
        id: entry.id,
        ...entry.data(),
    }));
}

/**
 * Menyimpan (membuat atau menimpa) dokumen tunggal `main` pada sebuah bagian.
 *
 * Digunakan untuk bagian single-doc seperti `profile/main` dan `about/main`.
 * Menggunakan `setDoc` dengan `merge: true` sehingga aman untuk membuat dokumen
 * baru maupun memperbarui yang sudah ada pada id tetap `main`. (Persyaratan 10.2, 10.3)
 *
 * @param {string} sectionId - Nama path koleksi bagian (mis. `profile`, `about`).
 * @param {Object} data - Data dokumen yang akan disimpan.
 * @returns {Promise<void>}
 */
export async function saveSection(sectionId, data) {
    await setDoc(doc(db, sectionId, SINGLE_DOC_ID), data, { merge: true });
}

/**
 * Membuat dokumen baru pada sebuah koleksi.
 *
 * @param {string} collectionName - Nama koleksi tujuan.
 * @param {Object} data - Data dokumen yang akan disimpan.
 * @returns {Promise<string>} Id dokumen yang baru dibuat. (Persyaratan 10.2)
 */
export async function createEntry(collectionName, data) {
    const ref = await addDoc(collection(db, collectionName), data);
    return ref.id;
}

/**
 * Memperbarui dokumen yang sudah ada pada sebuah koleksi.
 *
 * @param {string} collectionName - Nama koleksi dokumen.
 * @param {string} id - Id dokumen yang diperbarui.
 * @param {Object} data - Field yang akan diperbarui.
 * @returns {Promise<void>} (Persyaratan 10.3)
 */
export async function updateEntry(collectionName, id, data) {
    await updateDoc(doc(db, collectionName, id), data);
}

/**
 * Menghapus dokumen dari sebuah koleksi.
 *
 * @param {string} collectionName - Nama koleksi dokumen.
 * @param {string} id - Id dokumen yang dihapus.
 * @returns {Promise<void>} (Persyaratan 10.4)
 */
export async function deleteEntry(collectionName, id) {
    await deleteDoc(doc(db, collectionName, id));
}
