import { useEffect, useState } from 'react';
import { useLanguage } from '../../../context/LanguageContext.jsx';
import {
    getSection,
    saveSection,
} from '../../../services/contentService.js';
import { validateEntry } from '../../../utils/validation.js';

/**
 * Path koleksi "Tentang Saya".
 */
const SECTION = 'about';

/**
 * Label dwibahasa untuk editor Tentang Saya.
 *
 * @type {Record<string, { id: string, en: string }>}
 */
const LABELS = Object.freeze({
    title: { id: 'Editor Tentang Saya', en: 'About Editor' },
    bodyId: { id: 'Narasi (Indonesia)', en: 'Body (Indonesian)' },
    bodyEn: { id: 'Narasi (Inggris)', en: 'Body (English)' },
    save: { id: 'Simpan', en: 'Save' },
    saving: { id: 'Menyimpan...', en: 'Saving...' },
    loading: { id: 'Memuat...', en: 'Loading...' },
    required: { id: 'Kolom ini wajib diisi.', en: 'This field is required.' },
    saveSuccess: { id: 'Konten berhasil disimpan.', en: 'Content saved successfully.' },
    saveError: {
        id: 'Gagal menyimpan konten. Silakan coba lagi.',
        en: 'Failed to save content. Please try again.',
    },
});

/**
 * Editor Tentang Saya (single-doc) untuk `about/main`.
 *
 * Memuat dokumen via `getSection`, menyediakan kolom narasi dwibahasa
 * (`body.id`/`body.en`). Menahan penyimpanan bila narasi kosong via
 * `validateEntry` (Persyaratan 10.6, 10.7). Menyimpan via `updateEntry` bila
 * dokumen sudah ada atau `createEntry` bila belum; menampilkan notifikasi dan
 * mempertahankan data form bila gagal. (Persyaratan 10.1, 10.2, 10.3)
 *
 * @returns {import('react').ReactElement}
 */
export function AboutEditor() {
    const { language } = useLanguage();
    const t = (key) => LABELS[key][language] ?? LABELS[key].id;

    const [body, setBody] = useState({ id: '', en: '' });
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
                    setBody({ id: data.body?.id ?? '', en: data.body?.en ?? '' });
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
     * Menangani penyimpanan konten Tentang Saya.
     *
     * @param {import('react').FormEvent<HTMLFormElement>} event
     */
    const handleSubmit = async (event) => {
        event.preventDefault();
        setStatus(null);

        const invalid = validateEntry({ body }, ['body']);
        setErrors(invalid);
        if (invalid.length > 0) {
            return;
        }

        const payload = { body: { id: body.id, en: body.en } };

        setSaving(true);
        try {
            await saveSection(SECTION, payload);
            setExists(true);
            setStatus({ type: 'success', message: t('saveSuccess') });
        } catch {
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
                    <label htmlFor="about-body-id" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        {t('bodyId')}
                    </label>
                    <textarea
                        id="about-body-id"
                        rows={5}
                        value={body.id}
                        onChange={(e) => setBody({ ...body, id: e.target.value })}
                        className="block w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                    />
                </div>

                <div>
                    <label htmlFor="about-body-en" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        {t('bodyEn')}
                    </label>
                    <textarea
                        id="about-body-en"
                        rows={5}
                        value={body.en}
                        onChange={(e) => setBody({ ...body, en: e.target.value })}
                        className="block w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                    />
                    {errors.includes('body') ? (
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
