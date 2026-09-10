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
 * Path koleksi sertifikasi.
 */
const SECTION = 'certifications';

/**
 * Kolom wajib untuk entri sertifikasi.
 *
 * @type {string[]}
 */
const REQUIRED_FIELDS = ['name', 'issuer', 'year'];

/**
 * Label dwibahasa untuk editor Sertifikasi.
 *
 * @type {Record<string, { id: string, en: string }>}
 */
const LABELS = Object.freeze({
    title: { id: 'Editor Sertifikasi', en: 'Certification Editor' },
    name: { id: 'Nama', en: 'Name' },
    issuer: { id: 'Lembaga Penerbit', en: 'Issuer' },
    year: { id: 'Tahun', en: 'Year' },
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
 * Membuat objek form kosong untuk entri sertifikasi.
 *
 * @returns {{ name: string, issuer: string, year: string }}
 */
function emptyForm() {
    return {
        name: '',
        issuer: '',
        year: '',
    };
}

/**
 * Editor CRUD koleksi Sertifikasi (`certifications`).
 *
 * Menampilkan daftar entri dan formulir tambah/ubah dengan kolom nama,
 * lembaga penerbit, dan tahun (angka). Penyimpanan ditahan saat kolom wajib
 * kosong via `validateEntry` (Persyaratan 10.6). CRUD melalui `contentService`
 * dengan notifikasi gagal dan retensi data form. (Persyaratan 10.1–10.4)
 *
 * @returns {import('react').ReactElement}
 */
export function CertificationEditor() {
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
            name: entry.name ?? '',
            issuer: entry.issuer ?? '',
            year: entry.year != null ? String(entry.year) : '',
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

        const parsedYear = Number.parseInt(form.year, 10);
        const candidate = {
            name: form.name,
            issuer: form.issuer,
            year: Number.isNaN(parsedYear) ? null : parsedYear,
        };
        const invalid = validateEntry(candidate, REQUIRED_FIELDS);
        setErrors(invalid);
        if (invalid.length > 0) {
            return;
        }

        const payload = {
            name: form.name.trim(),
            issuer: form.issuer.trim(),
            year: parsedYear,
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
                                        {entry.name ?? ''} — {entry.issuer ?? ''} ({entry.year ?? ''})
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
                            <label htmlFor="cert-name" className={labelClass}>{t('name')}</label>
                            <input id="cert-name" type="text" value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                className={inputClass} />
                            {errors.includes('name') ? (
                                <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{t('required')}</p>
                            ) : null}
                        </div>
                        <div>
                            <label htmlFor="cert-issuer" className={labelClass}>{t('issuer')}</label>
                            <input id="cert-issuer" type="text" value={form.issuer}
                                onChange={(e) => setForm({ ...form, issuer: e.target.value })}
                                className={inputClass} />
                            {errors.includes('issuer') ? (
                                <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{t('required')}</p>
                            ) : null}
                        </div>
                        <div>
                            <label htmlFor="cert-year" className={labelClass}>{t('year')}</label>
                            <input id="cert-year" type="number" value={form.year}
                                onChange={(e) => setForm({ ...form, year: e.target.value })}
                                className={inputClass} />
                            {errors.includes('year') ? (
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
