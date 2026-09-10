import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';

/**
 * Komponen rute terlindungi (ProtectedRoute) untuk antarmuka CMS.
 *
 * Membaca status autentikasi melalui `useAuth`. Selama status awal belum
 * diketahui (`loading`), menampilkan indikator pemuatan agar tidak terjadi
 * pengalihan prematur. Bila tidak ada Admin terautentikasi, mengarahkan ke
 * `/admin/login` (Persyaratan 9.5, 9.3). Bila terautentikasi, merender
 * `children` bila disediakan, atau `<Outlet />` untuk rute bersarang.
 *
 * @param {{ children?: import('react').ReactNode }} props
 * @returns {import('react').ReactElement}
 */
export function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();
    const { language } = useLanguage();

    if (loading) {
        // Hindari pengalihan prematur sebelum status autentikasi diketahui.
        return (
            <div
                role="status"
                aria-live="polite"
                className="flex min-h-screen items-center justify-center bg-gray-50 text-gray-600 dark:bg-gray-900 dark:text-gray-300"
            >
                {language === 'en' ? 'Loading...' : 'Memuat...'}
            </div>
        );
    }

    if (user == null) {
        // Pengguna tak terautentikasi diarahkan ke halaman masuk. (Persyaratan 9.5)
        return <Navigate to="/admin/login" replace />;
    }

    return children != null ? <>{children}</> : <Outlet />;
}
