import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';

/**
 * Label dwibahasa untuk antarmuka halaman masuk.
 *
 * @type {Record<string, { id: string, en: string }>}
 */
const LABELS = Object.freeze({
    title: { id: 'Masuk Admin', en: 'Admin Sign In' },
    email: { id: 'Email', en: 'Email' },
    password: { id: 'Kata Sandi', en: 'Password' },
    submit: { id: 'Masuk', en: 'Sign In' },
    submitting: { id: 'Memproses...', en: 'Signing in...' },
    // Pesan kesalahan umum yang tidak membocorkan detail sensitif. (Persyaratan 9.2)
    error: {
        id: 'Email atau kata sandi salah.',
        en: 'Invalid email or password.',
    },
});

/**
 * Halaman masuk Admin (LoginPage).
 *
 * Menyediakan formulir email dan kata sandi. Saat dikirim, memanggil
 * `useAuth().signIn`. Bila kredensial valid, mengarahkan ke `/admin`
 * (Persyaratan 9.1). Bila kredensial tidak valid, menampilkan pesan kesalahan
 * umum yang tidak membocorkan detail sensitif (Persyaratan 9.2).
 *
 * @returns {import('react').ReactElement}
 */
export function LoginPage() {
    const { signIn } = useAuth();
    const { language } = useLanguage();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    /** Menerjemahkan label sesuai bahasa aktif dengan fallback ke bahasa Indonesia. */
    const t = (key) => LABELS[key][language] ?? LABELS[key].id;

    /**
     * Menangani pengiriman formulir masuk.
     *
     * @param {import('react').FormEvent<HTMLFormElement>} event
     */
    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            await signIn(email, password);
            // Kredensial valid: arahkan ke antarmuka CMS. (Persyaratan 9.1)
            navigate('/admin');
        } catch {
            // Tangkap error Firebase Auth; tampilkan pesan umum tanpa detail sensitif. (Persyaratan 9.2)
            setError(t('error'));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 dark:bg-gray-900">
            <div className="w-full max-w-sm rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <h1 className="mb-6 text-xl font-bold text-gray-900 dark:text-gray-100">
                    {t('title')}
                </h1>

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <div>
                        <label
                            htmlFor="email"
                            className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
                        >
                            {t('email')}
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="username"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="block w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
                        >
                            {t('password')}
                        </label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="block w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                        />
                    </div>

                    {error ? (
                        <p
                            role="alert"
                            className="text-sm text-red-600 dark:text-red-400"
                        >
                            {error}
                        </p>
                    ) : null}

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-500 dark:hover:bg-blue-600"
                    >
                        {submitting ? t('submitting') : t('submit')}
                    </button>
                </form>
            </div>
        </main>
    );
}
