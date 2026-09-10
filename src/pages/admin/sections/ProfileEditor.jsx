import { useEffect, useState } from 'react';
import { useLanguage } from '../../../context/LanguageContext.jsx';
import {
    getSection,
    saveSection,
} from '../../../services/contentService.js';
import { validateEntry } from '../../../utils/validation.js';

/**
 * Path koleksi profil dan id dokumen tunggal.
 */
const SECTION = 'profile';

/**
 * Label dwibahasa untuk editor Profil.
 *
 * @type {Record<string, { id: string, en: string }>}
 */
const LABELS = Object.freeze({
    title: { id: 'Editor Profil', en: 'Profile Editor' },
    name: { id: 'Nama', en: 'Name' },
    summaryId: { id: 'Ringkasan (Indonesia)', en: 'Summary (Indonesian)' },
    summaryEn: { id: 'Ringkasan (Inggris)', en: 'Summary (English)' },
    location: { id: 'Lokasi', en: 'Location' },
    phone: { id: 'Telepon', en: 'Phone' },
    email: { id: 'Email', en: 'Email' },
    save: { id: 'Simpan', en: 'Save' },
    saving: { id: 'Menyimpan...', en: 'Saving...' },
    loading: { id: 'Memuat...', en: 'Loading...' },
    required: { id: 'Kolom ini wajib diisi.', en: 'This field is required.' },
    saveSuccess: { id: 'Profil berhasil disimpan.', en: 'Profile saved successfully.' },
    saveError: {
        id: 'Gagal menyimpan profil. Silakan coba lagi.',
        en: 'Failed to save profile. Please try again.',
    },
});

/**
 * Editor Profil (single-doc) untuk `profile/main`.
 *
 * Memuat data melalui `getSection`, menyediakan kolom nama, ringkasan dwibahasa
 * (`id`/`en`), dan kontak (lokasi, telepon, email). Menahan penyimpanan saat
 * kolom wajib kosong via `validateEntry` dan menampilkan pesan per kolom
 * (Persyaratan 10.6, 10.7). Menyimpan melalui `updateEntry` bila dokumen sudah
 * ada atau `createEntry` bila belum, serta menampilkan notifikasi dan
 * mempertahankan data form bila gagal. (Persyaratan 10.1, 10.2, 10.3)
 *
 * @returns {import('react').ReactElement}
 */
export function ProfileEditor() {
    const { language } = useLanguage();
    const t = (key) => LABELS[key][language] ?? LABELS[key].id;

    const [form, setForm] = useState({
        name: '',
        summary: { id: '', en: '' },
        contact: { location: '', phone: '', email: '' },
    });
    const [exists, setExists] = useState(false);
    const [loading, setLoading] = useState(true);
    const [errors, setErrors] = useState([]);
    const [saving, setSaving] = useState(false);
    const [status, setStatus] = useState(/** @type {null | { type: 'success'|'error', message: string }} */(null));

    useEffect(() => {
        let active = true;
        (async () => {
            try {
                const data = await getSection(SECTION);
                if (active && data != null) {
                    setForm({
                        name: data.name ?? '',
                        summary: { id: data.summary?.id ?? '', en: data.summary?.en ?? '' },
                        contact: {
                            location: data.contact?.location ?? '',
                            phone: data.contact?.phone ?? '',
                            email: data.contact?.email ?? '',
                        },
                    });
                    setExists(true);
                }
            } catch {
                // Kegagalan muat dibiarkan: form tetap kosong dan dapat diisi.
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        })();
        return () => {
            active = false;
        };
    }, []);

    /**
     * Menangani penyimpanan profil.
     *
     * @param {import('react').FormEvent<HTMLFormElement>} event
     */
    const handleSubmit = async (event) => {
        event.preventDefault();
        setStatus(null);

        // Validasi kolom wajib (nama, ringkasan, email). (Persyaratan 10.6)
        const candidate = {
            name: form.name,
            summary: form.summary,
            email: form.contact.email,
        };
        const invalid = validateEntry(candidate, ['name', 'summary', 'email']);
        setErrors(invalid);
        if (invalid.length > 0) {
            return;
        }

        const payload = {
            name: form.name.trim(),
            summary: { id: form.summary.id, en: form.summary.en },
            contact: {
                location: form.contact.location,
                phone: form.contact.phone,
                email: form.contact.email,
            },
        };

        setSaving(true);
        try {
            await saveSection(SECTION, payload);
            setExists(true);
            setStatus({ type: 'success', message: t('saveSuccess') });
        } catch {
            // Pertahankan data form agar Admin dapat mencoba ulang. (Persyaratan 10.2, 10.3)
            setStatus({ type: 'error', message: t('saveError') });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <p role="status" className="text-gray-600 dark:text-gray-300">
                {t('loading')}
            </p>
        );
    }

    return (
        <section aria-label={t('title')}>
            <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-gray-100">
                {t('title')}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                    <label htmlFor="profile-name" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        {t('name')}
                    </label>
                    <input
                        id="profile-name"
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="block w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                    />
                    {errors.includes('name') ? (
                        <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{t('required')}</p>
                    ) : null}
                </div>

                <div>
                    <label htmlFor="profile-summary-id" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        {t('summaryId')}
                    </label>
                    <textarea
                        id="profile-summary-id"
                        rows={3}
                        value={form.summary.id}
                        onChange={(e) => setForm({ ...form, summary: { ...form.summary, id: e.target.value } })}
                        className="block w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                    />
                </div>

                <div>
                    <label htmlFor="profile-summary-en" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        {t('summaryEn')}
                    </label>
                    <textarea
                        id="profile-summary-en"
                        rows={3}
                        value={form.summary.en}
                        onChange={(e) => setForm({ ...form, summary: { ...form.summary, en: e.target.value } })}
                        className="block w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                    />
                    {errors.includes('summary') ? (
                        <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{t('required')}</p>
                    ) : null}
                </div>

                <div>
                    <label htmlFor="profile-location" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        {t('location')}
                    </label>
                    <input
                        id="profile-location"
                        type="text"
                        value={form.contact.location}
                        onChange={(e) => setForm({ ...form, contact: { ...form.contact, location: e.target.value } })}
                        className="block w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                    />
                </div>

                <div>
                    <label htmlFor="profile-phone" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        {t('phone')}
                    </label>
                    <input
                        id="profile-phone"
                        type="tel"
                        value={form.contact.phone}
                        onChange={(e) => setForm({ ...form, contact: { ...form.contact, phone: e.target.value } })}
                        className="block w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                    />
                </div>

                <div>
                    <label htmlFor="profile-email" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        {t('email')}
                    </label>
                    <input
                        id="profile-email"
                        type="email"
                        value={form.contact.email}
                        onChange={(e) => setForm({ ...form, contact: { ...form.contact, email: e.target.value } })}
                        className="block w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                    />
                    {errors.includes('email') ? (
                        <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{t('required')}</p>
                    ) : null}
                </div>

                {status != null ? (
                    <p
                        role={status.type === 'error' ? 'alert' : 'status'}
                        className={status.type === 'error'
                            ? 'text-sm text-red-600 dark:text-red-400'
                            : 'text-sm text-green-600 dark:text-green-400'}
                    >
                        {status.message}
                    </p>
                ) : null}

                <button
                    type="submit"
                    disabled={saving}
                    className="rounded bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-500 dark:hover:bg-blue-600"
                >
                    {saving ? t('saving') : t('save')}
                </button>
            </form>
        </section>
    );
}
