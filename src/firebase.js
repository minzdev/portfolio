/**
 * Inisialisasi Firebase untuk Portfolio Website.
 *
 * Modul ini menginisialisasi aplikasi Firebase dan mengekspor instans
 * Firestore (`db`) sebagai `Content_Store` serta Authentication (`auth`)
 * sebagai `Authentication_Service`. Konfigurasi dibaca dari variabel
 * lingkungan Vite (`import.meta.env.VITE_FIREBASE_*`) sehingga kredensial
 * tidak ditanam langsung pada kode. (Persyaratan 1.2, 9.1)
 */

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

/**
 * Konfigurasi Firebase yang bersumber dari variabel lingkungan Vite.
 * @type {import('firebase/app').FirebaseOptions}
 */
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

/** Instans aplikasi Firebase yang sudah diinisialisasi. */
export const app = initializeApp(firebaseConfig);

/**
 * Instans Firestore (`Content_Store`) untuk operasi baca/tulis konten.
 * @type {import('firebase/firestore').Firestore}
 */
export const db = getFirestore(app);

/**
 * Instans Firebase Authentication (`Authentication_Service`) untuk akses Admin.
 * @type {import('firebase/auth').Auth}
 */
export const auth = getAuth(app);
