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
 * Path koleksi pendidikan.
 */
const SECTION = 'education';

/**
 * Kolom wajib untuk entri pendidikan.
 *
 * @type {string[]}
 */
const REQUIRED_FIELDS = ['institution', 'program', 'startDate'];

/**
 * Label dwibahasa untuk editor Pendidikan.
 *
 * @type {Record<string, { id: string, en: string }>}
 */
const LABELS = Object.freeze({
    title: { id: 'Editor Pendidikan', en: 'Education Editor' },
    institution: { id: 'Institusi', en: 'Institution' },
    programId: { id: 'Program (Indonesia)', en: 'Program (Indonesian)' },
    programEn: { id: 'Program (Inggris)', en: 'Program (English)' },
    startDate: { id: 'Tanggal Mulai (YYYY-MM)', en: 'Start Date (YYYY-MM)' },
    endDate: { id: 'Tanggal Selesai (YYYY-MM, kosongkan bila berlanjut)', en: 'End Date (YYYY-MM, leave empty if ongoing)' },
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
 * Membuat objek form kosong untuk entri pendidikan.
 *
 * @returns {{ institution: string, program: { id: string, en: string }, startDate: string, endDate: string }}
 */
function emptyForm() {
    return {
        institution: '',
        program: { id: '', en: '' },
        startDate: '',
        endDate: '',
    };
}

/**
 * Editor CRUD koleksi Pendidikan (`education`).
 *
 * Menampilkan daftar entri dan formulir tambah/ubah. Program studi bersifat
 * dwibahasa (`id`/`en`) (Persyaratan 10.7). Penyimpanan ditahan saat kolom
 * wajib kosong via `validateEntry` (Persyaratan 10.6). CRUD melalui
 * `contentService` dengan notifikasi gagal dan retensi data form.
 * (Persyaratan 10.1–10.4)
 *
 * @returns {import('react').ReactElement}
 */
export function EducationEditor() {
    const { language } = useLanguage();
    const t = (key) => LABELS[key][language] ?? LABELS[key].id;

    const [entries, setEntries] = useState(/** @type {Array<Object>} */([]));
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(/** @type {string|null} */(null));
    const [errors, setErrors] = useState([]);
    const [saving, setSaving] = useState(false);
    const [status, setStatus] = useState(/** @type {null | { type: 'error', message: string }} */(null));

    const reload = async () => {
        try {
            const data = await listEntries(SECTION);
            setEntries(Array.isArray(data) ? data : []);
        } catch {
            // Kegagalan muat dibiarkan.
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
            institution: entry.institution ?? '',
            program: { id: entry.program?.id ?? '', en: entry.program?.en ?? '' },
            startDate: entry.startDate ?? '',
            endDate: entry.endDate ?? '',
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
            institution: form.institution.trim(),
            program: { id: form.program.id, en: form.program.en },
            startDate: form.startDate.trim(),
            endDate: form.endDate.trim() === '' ? null : form.endDate.trim(),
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
                                        {entry.institution ?? ''} — {entry.program?.[language] ?? entry.program?.id ?? ''}
                                    </span>
                                    <span className="flex gap-2">
                                        <button type="button" onClick={() => startEdit(entry)}
                                            className="rounded px-2 py-1 text-sm text-blue-600 hover:underline dark:text-blue-400">
                                            {t('edit')}
                                        </button>
                                        <button type="button" onClick={() => handleDelete(entry.id)}
                                            className="rounded px-2 py-1 text-sm text-red-600 hover:underline dark:text-red-400">
                                            {t('delete')}
                                        </button>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                        <div>
                            <label htmlFor="edu-institution" className={labelClass}>{t('institution')}</label>
                            <input id="edu-institution" type="text" value={form.institution}
                                onChange={(e) => setForm({ ...form, institution: e.target.value })}
                                className={inputClass} />
                            {errors.includes('institution') ? (
                                <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{t('required')}</p>
                            ) : null}
                        </div>
                        <div>
                            <label htmlFor="edu-program-id" className={labelClass}>{t('programId')}</label>
                            <input id="edu-program-id" type="text" value={form.program.id}
                                onChange={(e) => setForm({ ...form, program: { ...form.program, id: e.target.value } })}
                                className={inputClass} />
                        </div>
                        <div>
                            <label htmlFor="edu-program-en" className={labelClass}>{t('programEn')}</label>
                            <input id="edu-program-en" type="text" value={form.program.en}
                                onChange={(e) => setForm({ ...form, program: { ...form.program, en: e.target.value } })}
                                className={inputClass} />
                            {errors.includes('program') ? (
                                <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{t('required')}</p>
                            ) : null}
                        </div>
                        <div>
                            <label htmlFor="edu-start" className={labelClass}>{t('startDate')}</label>
                            <input id="edu-start" type="text" placeholder="2016-08" value={form.startDate}
                                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                                className={inputClass} />
                            {errors.includes('startDate') ? (
                                <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{t('required')}</p>
                            ) : null}
                        </div>
                        <div>
                            <label htmlFor="edu-end" className={labelClass}>{t('endDate')}</label>
                            <input id="edu-end" type="text" placeholder="2020-07" value={form.endDate}
                                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                                className={inputClass} />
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
