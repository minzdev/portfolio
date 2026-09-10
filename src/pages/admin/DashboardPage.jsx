import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { ProfileEditor } from './sections/ProfileEditor.jsx';
import { AboutEditor } from './sections/AboutEditor.jsx';
import { ExperienceEditor } from './sections/ExperienceEditor.jsx';
import { SkillsEditor } from './sections/SkillsEditor.jsx';
import { EducationEditor } from './sections/EducationEditor.jsx';
import { CertificationEditor } from './sections/CertificationEditor.jsx';

/**
 * Daftar Bagian_Konten beserta label dwibahasa dan komponen editornya.
 *
 * @type {ReadonlyArray<{ key: string, label: { id: string, en: string }, Editor: import('react').ComponentType }>}
 */
const SECTIONS = Object.freeze([
    { key: 'profile', label: { id: 'Profil', en: 'Profile' }, Editor: ProfileEditor },
    { key: 'about', label: { id: 'Tentang Saya', en: 'About' }, Editor: AboutEditor },
    { key: 'experience', label: { id: 'Pengalaman Kerja', en: 'Experience' }, Editor: ExperienceEditor },
    { key: 'skills', label: { id: 'Keahlian', en: 'Skills' }, Editor: SkillsEditor },
    { key: 'education', label: { id: 'Pendidikan', en: 'Education' }, Editor: EducationEditor },
    { key: 'certifications', label: { id: 'Sertifikasi', en: 'Certification' }, Editor: CertificationEditor },
]);

/**
 * Label dwibahasa untuk antarmuka dasbor CMS.
 *
 * @type {Record<string, { id: string, en: string }>}
 */
const LABELS = Object.freeze({
    title: { id: 'Dasbor Admin', en: 'Admin Dashboard' },
    sections: { id: 'Bagian Konten', en: 'Content Sections' },
    signOut: { id: 'Keluar', en: 'Sign Out' },
});

/**
 * Halaman dasbor CMS (DashboardPage).
 *
 * Menyediakan navigasi ke editor tiap Bagian_Konten (Profil, Tentang Saya,
 * Pengalaman Kerja, Keahlian, Pendidikan, Sertifikasi) dan menampilkan editor
 * bagian yang dipilih. Menyediakan kontrol keluar melalui `useAuth().signOut`
 * lalu mengarahkan ke halaman publik. (Persyaratan 10.1, 9.4)
 *
 * @returns {import('react').ReactElement}
 */
export function DashboardPage() {
    const { signOut } = useAuth();
    const { language } = useLanguage();
    const navigate = useNavigate();

    const [activeKey, setActiveKey] = useState(SECTIONS[0].key);

    const t = (key) => LABELS[key][language] ?? LABELS[key].id;

    const active = SECTIONS.find((section) => section.key === activeKey) ?? SECTIONS[0];
    const ActiveEditor = active.Editor;

    /** Mengakhiri sesi Admin lalu mengarahkan ke halaman publik. (Persyaratan 9.4) */
    const handleSignOut = async () => {
        try {
            await signOut();
        } finally {
            navigate('/');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <header className="border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
                    <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                        {t('title')}
                    </h1>
                    <button
                        type="button"
                        onClick={handleSignOut}
                        className="rounded bg-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600"
                    >
                        {t('signOut')}
                    </button>
                </div>
            </header>

            <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 md:flex-row">
                <nav
                    aria-label={t('sections')}
                    className="shrink-0 md:w-56"
                >
                    <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        {t('sections')}
                    </h2>
                    <ul className="flex flex-wrap gap-2 md:flex-col">
                        {SECTIONS.map((section) => (
                            <li key={section.key}>
                                <button
                                    type="button"
                                    onClick={() => setActiveKey(section.key)}
                                    aria-current={section.key === activeKey ? 'page' : undefined}
                                    className={`w-full rounded px-3 py-2 text-left text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${section.key === activeKey
                                            ? 'bg-blue-600 text-white dark:bg-blue-500'
                                            : 'text-gray-700 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-800'
                                        }`}
                                >
                                    {section.label[language] ?? section.label.id}
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>

                <main className="flex-1 rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                    <ActiveEditor />
                </main>
            </div>
        </div>
    );
}
