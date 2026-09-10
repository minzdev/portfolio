/**
 * Lapisan akses autentikasi (Authentication_Service) yang membungkus Firebase Auth.
 *
 * Modul ini menyediakan operasi masuk, keluar, dan pemantauan perubahan status
 * autentikasi Admin tanpa memanggil Firebase Auth SDK secara langsung dari
 * komponen. (Persyaratan 9.1, 9.2, 9.4)
 */

import {
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
} from 'firebase/auth';
import { auth } from '../firebase.js';

/**
 * Memasukkan Admin menggunakan email dan kata sandi.
 *
 * @param {string} email - Alamat email Admin.
 * @param {string} password - Kata sandi Admin.
 * @returns {Promise<import('firebase/auth').UserCredential>} Kredensial pengguna bila berhasil. (Persyaratan 9.1, 9.2)
 */
export function signIn(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
}

/**
 * Mengakhiri sesi Admin yang sedang aktif.
 *
 * @returns {Promise<void>} (Persyaratan 9.4)
 */
export function signOutAdmin() {
    return signOut(auth);
}

/**
 * Mendaftarkan callback yang dipanggil setiap kali status autentikasi berubah.
 *
 * @param {(user: import('firebase/auth').User|null) => void} callback - Dipanggil dengan pengguna aktif atau null.
 * @returns {import('firebase/auth').Unsubscribe} Fungsi untuk membatalkan langganan. (Persyaratan 9.1, 9.4)
 */
export function onAuthChange(callback) {
    return onAuthStateChanged(auth, callback);
}
