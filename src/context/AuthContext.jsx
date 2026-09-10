import { createContext, useContext, useEffect, useState } from 'react';
import {
    signIn as authSignIn,
    signOutAdmin,
    onAuthChange,
} from '../services/authService.js';

/**
 * @typedef {Object} AuthContextValue
 * @property {import('firebase/auth').User|null} user - Admin terautentikasi, atau null bila belum masuk.
 * @property {boolean} loading - Bernilai true selama status autentikasi awal belum diketahui.
 * @property {(email: string, password: string) => Promise<void>} signIn - Memasukkan Admin.
 * @property {() => Promise<void>} signOut - Mengakhiri sesi Admin.
 */

const AuthContext = createContext(/** @type {AuthContextValue|null} */(null));

/**
 * Provider Auth_Context. Memantau status autentikasi Admin melalui
 * `onAuthChange` (Firebase Auth), serta menyediakan fungsi `signIn` dan
 * `signOut` yang membungkus `authService`.
 *
 * Saat dipasang, provider berlangganan perubahan status autentikasi untuk
 * menetapkan `user` dan menandai `loading=false`; langganan dibatalkan saat
 * dilepas. (Persyaratan 9.1, 9.2, 9.4)
 *
 * @param {{ children: import('react').ReactNode }} props
 */
export function AuthProvider({ children }) {
    const [user, setUser] = useState(/** @type {import('firebase/auth').User|null} */(null));
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Berlangganan perubahan status autentikasi; tetapkan user dan akhiri loading.
        const unsubscribe = onAuthChange((nextUser) => {
            setUser(nextUser);
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    /**
     * Memasukkan Admin menggunakan email dan kata sandi. Error dibiarkan
     * merambat agar pemanggil (mis. LoginPage) dapat menanganinya. (Persyaratan 9.1, 9.2)
     *
     * @param {string} email
     * @param {string} password
     * @returns {Promise<void>}
     */
    const signIn = async (email, password) => {
        await authSignIn(email, password);
    };

    /**
     * Mengakhiri sesi Admin yang sedang aktif. (Persyaratan 9.4)
     *
     * @returns {Promise<void>}
     */
    const signOut = async () => {
        await signOutAdmin();
    };

    return (
        <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
            {children}
        </AuthContext.Provider>
    );
}

/**
 * Hook untuk mengakses Auth_Context.
 *
 * @returns {AuthContextValue}
 */
export function useAuth() {
    const context = useContext(AuthContext);
    if (context == null) {
        throw new Error('useAuth harus digunakan di dalam AuthProvider');
    }
    return context;
}
