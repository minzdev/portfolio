import { Routes, Route } from 'react-router-dom';
import { PublicPortfolioPage } from './pages/PublicPortfolioPage.jsx';
import { LoginPage } from './pages/admin/LoginPage.jsx';
import { DashboardPage } from './pages/admin/DashboardPage.jsx';
import { ProtectedRoute } from './pages/admin/ProtectedRoute.jsx';

/**
 * Komponen akar aplikasi yang mendefinisikan routing.
 *
 * Rute yang tersedia:
 * - `/` halaman portofolio publik (single page dengan navigasi anchor).
 * - `/admin/login` halaman masuk Admin.
 * - `/admin/*` antarmuka CMS terlindungi; akses tanpa autentikasi dialihkan
 *   ke `/admin/login` melalui `ProtectedRoute`. (Persyaratan 9.5)
 *
 * Provider (Theme, Language, Auth) dan `BrowserRouter` dipasang di `main.jsx`,
 * sehingga komponen ini cukup mendeklarasikan `Routes`/`Route`.
 *
 * @returns {import('react').ReactElement}
 */
function App() {
    return (
        <Routes>
            <Route path="/" element={<PublicPortfolioPage />} />
            <Route path="/admin/login" element={<LoginPage />} />
            <Route
                path="/admin/*"
                element={
                    <ProtectedRoute>
                        <DashboardPage />
                    </ProtectedRoute>
                }
            />
        </Routes>
    );
}

export default App;
