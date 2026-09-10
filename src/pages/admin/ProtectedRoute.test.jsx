import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

// Mock authService; AuthContext bergantung padanya melalui onAuthChange.
vi.mock('../../services/authService.js', () => ({
    signIn: vi.fn(),
    signOutAdmin: vi.fn(),
    onAuthChange: vi.fn(),
}));

import { onAuthChange } from '../../services/authService.js';
import { AuthProvider } from '../../context/AuthContext.jsx';
import { LanguageProvider } from '../../context/LanguageContext.jsx';
import { ProtectedRoute } from './ProtectedRoute.jsx';

// Feature: portfolio-website
// Integration test ProtectedRoute: tanpa autentikasi dialihkan ke /admin/login,
// terautentikasi merender children, dan menampilkan indikator saat loading.
// Validates: Requirements 9.3, 9.5

/**
 * Merender ProtectedRoute di dalam router dengan rute login pembanding.
 *
 * @param {import('react').ReactNode} children
 */
function renderProtected(children) {
    return render(
        <MemoryRouter initialEntries={['/admin']}>
            <LanguageProvider>
                <AuthProvider>
                    <Routes>
                        <Route
                            path="/admin"
                            element={<ProtectedRoute>{children}</ProtectedRoute>}
                        />
                        <Route
                            path="/admin/login"
                            element={<div>Halaman Masuk</div>}
                        />
                    </Routes>
                </AuthProvider>
            </LanguageProvider>
        </MemoryRouter>
    );
}

describe('ProtectedRoute', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        cleanup();
        localStorage.clear();
    });

    it('menampilkan indikator pemuatan sebelum status autentikasi diketahui (Persyaratan 9.5)', () => {
        // Callback tidak pernah dipanggil: provider tetap dalam keadaan loading.
        onAuthChange.mockImplementation(() => vi.fn());

        renderProtected(<div>Konten Terlindungi</div>);

        expect(screen.getByRole('status')).toBeInTheDocument();
        expect(screen.queryByText('Konten Terlindungi')).not.toBeInTheDocument();
    });

    it('mengarahkan pengguna tak terautentikasi ke /admin/login (Persyaratan 9.5)', () => {
        // Firebase melaporkan tidak ada sesi (user null).
        onAuthChange.mockImplementation((cb) => {
            cb(null);
            return vi.fn();
        });

        renderProtected(<div>Konten Terlindungi</div>);

        expect(screen.getByText('Halaman Masuk')).toBeInTheDocument();
        expect(screen.queryByText('Konten Terlindungi')).not.toBeInTheDocument();
    });

    it('merender children saat pengguna terautentikasi (Persyaratan 9.3)', () => {
        // Firebase melaporkan sesi Admin aktif.
        onAuthChange.mockImplementation((cb) => {
            cb({ uid: 'admin-1', email: 'admin@example.com' });
            return vi.fn();
        });

        renderProtected(<div>Konten Terlindungi</div>);

        expect(screen.getByText('Konten Terlindungi')).toBeInTheDocument();
        expect(screen.queryByText('Halaman Masuk')).not.toBeInTheDocument();
    });
});
