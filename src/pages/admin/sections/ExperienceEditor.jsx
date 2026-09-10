import { useEffect, useState } from 'react';
import { useLanguage } from '../../../context/LanguageContext.jsx';
import {
    listEntries,
    createEntry,
    updateEntry,
    deleteEntry,
} from '../../../services/contentService.js';
import { validateEntry } from '../../../utils/validation.js';

/**
 * Path koleksi pengalaman kerja.
 */
const SECTION = 'experience';

/**
 * Kolom wajib untuk entri pengalaman kerja.
 *
 * @type {string[]}
 */
const REQUIRED_FIELDS = ['jobTitle', 'company', 'startDate', 'description'];

/**
 * Label dwibahasa untuk editor Pengalaman Kerja.
 *
 * @type {Record<string, { id: string, en: string }>}
 */
const LABELS = Object.freeze({
    title: { id: 'Editor Pengalaman Kerja', en: 'Experience Editor' },
    jobTitleId: { id: 'Jabatan (Indonesia)', en: 'Job Title (Indonesian)' },
    jobTitleEn: { id: 'Jabatan (Inggris)', en: 'Job Title (English)' },
    company: { id: 'Perusahaan', en: 'Company' },
    startDate: { id: 'Tanggal Mulai (YYYY-MM)', en: 'Start Date (YYYY-MM)' },
    endDate: { id: 'Tanggal Selesai (YYYY-MM, kosongkan bila berlanjut)', en: 'End Date (YYYY-MM, leave empty if ongoing)' },
    descriptionId: { id: 'Deskripsi (Indonesia)', en: 'Description (Indonesian)' },
    descriptionEn: { id: 'Deskripsi (Inggris)', en: 'Description (English)' },
    add: { id: 'Tambah Entri', en: 'Add Entry' },
    edit: { id: 'Ubah', en: 'Edit' },
    delete: { id: 'Hapus', en: 'Delete' },
    save: { id: 'Simpan', en: 'Save' },
    saving: { id: 'Menyimpan...', en: 'Saving...' },
    cancel: { id: 'Batal', en: 'Cancel' },
    loading: { id: 'Memuat...', en: 'Loading...' },
    empty: { id: 'Belum ada entri.', en: 'No entries yet.' },
    required: { id: 'Kolom ini wajib diisi.', en: 'This field is required.' },
    saveError: { id: 'Gagal menyimpan entri. Silakan coba lagi.', en: 'Failed to save entry. Please try again.' },
    deleteError: { id: 'Gagal menghapus entri. Silakan coba lagi.', en: 'Failed to delete entry. Please try again.' },
});

/**
 * Membuat objek form kosong untuk entri pengalaman kerja.
 *
 * @returns {{ jobTitle: { id: string, en: string }, company: string, startDate: string, endDate: string, description: { id: string, en: string } }}
 */
function emptyForm() {
    return {
        jobTitle: { id: '', en: '' },
        company: '',
        startDate: '',
        endDate: '',
        description: { id: '', en: '' },
    };
}

/**
 * Editor CRUD koleksi Pengalaman Kerja (`experience`).
 *
 * Menampilkan daftar entri dan formulir tambah/ubah. Kolom naratif (jabatan,
 * deskripsi) bersifat dwibahasa (`id`/`en`) (Persyaratan 10.7). Penyimpanan
 * ditahan saat kolom wajib kosong via `validateEntry` (Persyaratan 10.6).
 * Membuat/memperbarui/menghapus melalui `contentService`; kegagalan tulis
 * menampilkan notifikasi dan mempertahankan data form. (Persyaratan 10.1–10.4)
 *
 * @returns {import('react').ReactElement}
 */
export function ExperienceEditor() {
    const { language } = useLanguage();
    const t = (key) => LABELS[key][language] ?? LABELS[key].id;

    const [entries, setEntries] = useState(/** @type {Array<Object>} */([]));
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(/** @type {string|null} */(null));
    const [errors, setErrors] = useState([]);
    const [saving, setSaving] = useState(false);
    const [status, setStatus] = useState(/** @type {null | { type: 'success'|'error', message: string }} */(null));

    const reload = async () => {
        try {
            const data = await listEntries(SECTION);
            setEntries(Array.isArray(data) ? data : []);
        } catch {
            // Kegagalan muat dibiarkan: daftar tetap kosong.
        }
    };

    useEffect(() => {
        let active = true;
        (async () => {
            try {
                const data = await listEntries(SECTION);
                if (active) {
                    setEntries(Array.isArray(data) ? data : []);
                }
            } catch {
                // Kegagalan muat dibiarkan.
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

    /** Mengisi formulir dengan data entri untuk diubah. */
    const startEdit = (entry) => {
        setEditingId(entry.id);
        setErrors([]);
        setStatus(null);
        setForm({
            jobTitle: { id: entry.jobTitle?.id ?? '', en: entry.jobTitle?.en ?? '' },
            company: entry.company ?? '',
            startDate: entry.startDate ?? '',
            endDate: entry.endDate ?? '',
            description: { id: entry.description?.id ?? '', en: entry.description?.en ?? '' },
        });
    };

    /** Mengosongkan formulir dan keluar dari mode ubah. */
    const resetForm = () => {
        setEditingId(null);
        setForm(emptyForm());
        setErrors([]);
    };

    /**
     * Menangani penyimpanan entri (buat atau perbarui).
     *
     * @param {import('react').FormEvent<HTMLFormElement>} event
     */
    const handleSubmit = async (event) => {
        event.preventDefault();
        setStatus(null);

        const invalid = validateEntry(form, REQUIRED_FIELDS);
        setErrors(invalid);
        if (invalid.length > 0) {
            return;
        }

        const payload = {
            jobTitle: { id: form.jobTitle.id, en: form.jobTitle.en },
            company: form.company.trim(),
            startDate: form.startDate.trim(),
            endDate: form.endDate.trim() === '' ? null : form.endDate.trim(),
            description: { id: form.description.id, en: form.description.en },
        };

        setSaving(true);
        try {
            if (editingId != null) {
                await updateEntry(SECTION, editingId, payload);
            } else {
                await createEntry(SECTION, payload);
            }
            await reload();
            resetForm();
        } catch {
            // Pertahankan data form agar Admin dapat mencoba ulang. (Persyaratan 10.2, 10.3)
            setStatus({ type: 'error', message: t('saveError') });
        } finally {
            setSaving(false);
        }
    };

    /**
     * Menghapus sebuah entri.
     *
     * @param {string} id
     */
    const handleDelete = async (id) => {
        setStatus(null);
        try {
            await deleteEntry(SECTION, id);
            await reload();
            if (editingId === id) {
                resetForm();
            }
        } catch {
            setStatus({ type: 'error', message: t('deleteError') });
        }
    };

    const inputClass = 'block w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100';
    const labelClass = 'mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300';

    return (
        <section aria-label={t('title')}>
            <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-gray-100">
                {t('title')}
            </h2>

            {loading ? (
                <p role="status" className="text-gray-600 dark:text-gray-300">{t('loading')}</p>
            ) : (
                <>
                    {entries.length === 0 ? (
                        <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">{t('empty')}</p>
                    ) : (
                        <ul className="mb-6 space-y-2">
                            {entries.map((entry) => (
                                <li
                                    key={entry.id}
                                    className="flex items-center justify-between rounded border border-gray-200 px-3 py-2 dark:border-gray-700"
                                >
                                    <span className="text-gray-900 dark:text-gray-100">
                                        {(entry.jobTitle?.[language] ?? entry.jobTitle?.id ?? '')} — {entry.company ?? ''}
                                    </span>
                                    <span className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => startEdit(entry)}
                                            className="rounded px-2 py-1 text-sm text-blue-600 hover:underline dark:text-blue-400"
                                        >
                                            {t('edit')}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(entry.id)}
                                            className="rounded px-2 py-1 text-sm text-red-600 hover:underline dark:text-red-400"
                                        >
                                            {t('delete')}
                                        </button>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                        <div>
                            <label htmlFor="exp-jobtitle-id" className={labelClass}>{t('jobTitleId')}</label>
                            <input id="exp-jobtitle-id" type="text" value={form.jobTitle.id}
                                onChange={(e) => setForm({ ...form, jobTitle: { ...form.jobTitle, id: e.target.value } })}
                                className={inputClass} />
                        </div>
                        <div>
                            <label htmlFor="exp-jobtitle-en" className={labelClass}>{t('jobTitleEn')}</label>
                            <input id="exp-jobtitle-en" type="text" value={form.jobTitle.en}
                                onChange={(e) => setForm({ ...form, jobTitle: { ...form.jobTitle, en: e.target.value } })}
                                className={inputClass} />
                            {errors.includes('jobTitle') ? (
                                <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{t('required')}</p>
                            ) : null}
                        </div>
                        <div>
                            <label htmlFor="exp-company" className={labelClass}>{t('company')}</label>
                            <input id="exp-company" type="text" value={form.company}
                                onChange={(e) => setForm({ ...form, company: e.target.value })}
                                className={inputClass} />
                            {errors.includes('company') ? (
                                <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{t('required')}</p>
                            ) : null}
                        </div>
                        <div>
                            <label htmlFor="exp-start" className={labelClass}>{t('startDate')}</label>
                            <input id="exp-start" type="text" placeholder="2020-01" value={form.startDate}
                                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                                className={inputClass} />
                            {errors.includes('startDate') ? (
                                <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{t('required')}</p>
                            ) : null}
                        </div>
                        <div>
                            <label htmlFor="exp-end" className={labelClass}>{t('endDate')}</label>
                            <input id="exp-end" type="text" placeholder="2022-06" value={form.endDate}
                                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                                className={inputClass} />
                        </div>
                        <div>
                            <label htmlFor="exp-desc-id" className={labelClass}>{t('descriptionId')}</label>
                            <textarea id="exp-desc-id" rows={3} value={form.description.id}
                                onChange={(e) => setForm({ ...form, description: { ...form.description, id: e.target.value } })}
                                className={inputClass} />
                        </div>
                        <div>
                            <label htmlFor="exp-desc-en" className={labelClass}>{t('descriptionEn')}</label>
                            <textarea id="exp-desc-en" rows={3} value={form.description.en}
                                onChange={(e) => setForm({ ...form, description: { ...form.description, en: e.target.value } })}
                                className={inputClass} />
                            {errors.includes('description') ? (
                                <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{t('required')}</p>
                            ) : null}
                        </div>

                        {status != null ? (
                            <p role="alert" className="text-sm text-red-600 dark:text-red-400">{status.message}</p>
                        ) : null}

                        <div className="flex gap-2">
                            <button type="submit" disabled={saving}
                                className="rounded bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-500 dark:hover:bg-blue-600">
                                {saving ? t('saving') : (editingId != null ? t('save') : t('add'))}
                            </button>
                            {editingId != null ? (
                                <button type="button" onClick={resetForm}
                                    className="rounded border border-gray-300 px-4 py-2 font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800">
                                    {t('cancel')}
                                </button>
                            ) : null}
                        </div>
                    </form>
                </>
            )}
        </section>
    );
}
