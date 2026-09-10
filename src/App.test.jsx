import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import App from './App.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

// Mock hook pengambilan data agar halaman publik tidak menyentuh Firestore nyata.
vi.mock('./hooks/useContentSection.js', () => ({
    useContentSection: vi.fn(() => ({
        data: null,
        loading: true,
        error: null,
        reload: vi.fn(),
    })),
}));

// Mock contentService agar editor CMS tidak menginisialisasi Firebase nyata.
vi.mock('./services/contentService.js', () => ({
    getSection: vi.fn(),
    listEntries: vi.fn(),
    createEntry: vi.fn(),
    updateEntry: vi.fn(),
    deleteEntry: vi.fn(),
}));

// Mock authService agar AuthProvider tidak memanggil Firebase Auth nyata.
vi.mock('./services/authService.js', () => ({
    signIn: vi.fn(),
    signOutAdmin: vi.fn(),
    // Mulai tanpa sesi; selesaikan loading dengan user null.
    onAuthChange: vi.fn((cb) => {
        cb(null);
        return vi.fn();
    }),
}));

/**
 * Merakit App lengkap dengan seluruh Provider dan router uji.
 *
 * @param {string} initialEntry - Rute awal yang dikunjungi.
 * @returns {import('@testing-library/react').RenderResult}
 */
function renderApp(initialEntry = '/') {
    return render(
        <MemoryRouter initialEntries={[initialEntry]}>
            <ThemeProvider>
                <LanguageProvider>
                    <AuthProvider>
                        <App />
                    </AuthProvider>
                </LanguageProvider>
            </ThemeProvider>
        </MemoryRouter>
    );
}

describe('App routing', () => {
    afterEach(() => {
        cleanup();
        localStorage.clear();
        vi.clearAllMocks();
    });

    // Rute `/` merakit halaman portofolio publik beserta NavBar. (Persyaratan 11.2, 11.3)
    it('merender halaman publik dengan NavBar pada rute /', () => {
        renderApp('/');

        // Tautan merek pada NavBar menandakan halaman publik telah terakit.
        expect(
            screen.getByRole('link', { name: 'Suparman' })
        ).toBeInTheDocument();
    });

    // Akses tanpa autentikasi ke `/admin` dialihkan ke halaman masuk. (Persyaratan 9.5)
    it('mengalihkan akses /admin tanpa autentikasi ke halaman masuk', () => {
        renderApp('/admin');

        expect(
            screen.getByRole('heading', { name: /masuk admin/i })
        ).toBeInTheDocument();
    });
});
