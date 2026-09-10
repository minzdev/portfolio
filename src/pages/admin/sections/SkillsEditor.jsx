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
 * Path koleksi keahlian.
 */
const SECTION = 'skills';

/**
 * Kolom wajib untuk entri kategori keahlian.
 *
 * @type {string[]}
 */
const REQUIRED_FIELDS = ['categoryName', 'items'];

/**
 * Label dwibahasa untuk editor Keahlian.
 *
 * @type {Record<string, { id: string, en: string }>}
 */
const LABELS = Object.freeze({
    title: { id: 'Editor Keahlian', en: 'Skills Editor' },
    categoryId: { id: 'Nama Kategori (Indonesia)', en: 'Category Name (Indonesian)' },
    categoryEn: { id: 'Nama Kategori (Inggris)', en: 'Category Name (English)' },
    items: { id: 'Item (pisahkan dengan koma)', en: 'Items (comma-separated)' },
    order: { id: 'Urutan', en: 'Order' },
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
 * Membuat objek form kosong untuk kategori keahlian.
 *
 * @returns {{ categoryName: { id: string, en: string }, items: string, order: string }}
 */
function emptyForm() {
    return {
        categoryName: { id: '', en: '' },
        items: '',
        order: '',
    };
}

/**
 * Mengubah string item dipisah koma menjadi array string tanpa entri kosong.
 *
 * @param {string} raw - String item dipisah koma.
 * @returns {string[]} Daftar item.
 */
function parseItems(raw) {
    return raw
        .split(',')
        .map((item) => item.trim())
        .filter((item) => item !== '');
}

/**
 * Editor CRUD koleksi Keahlian (`skills`).
 *
 * Menampilkan daftar kategori dan formulir tambah/ubah. Nama kategori bersifat
 * dwibahasa (`id`/`en`) (Persyaratan 10.7); item disimpan sebagai `string[]`
 * dan `order` sebagai angka. Penyimpanan ditahan saat kolom wajib kosong via
 * `validateEntry` (Persyaratan 10.6). CRUD melalui `contentService` dengan
 * notifikasi gagal dan retensi data form. (Persyaratan 10.1–10.4)
 *
 * @returns {import('react').ReactElement}
 */
export function SkillsEditor() {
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
            categoryName: { id: entry.categoryName?.id ?? '', en: entry.categoryName?.en ?? '' },
            items: Array.isArray(entry.items) ? entry.items.join(', ') : '',
            order: entry.order != null ? String(entry.order) : '',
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

        const items = parseItems(form.items);
        const candidate = { categoryName: form.categoryName, items };
        const invalid = validateEntry(candidate, REQUIRED_FIELDS);
        setErrors(invalid);
        if (invalid.length > 0) {
            return;
        }

        const parsedOrder = Number.parseInt(form.order, 10);
        const payload = {
            categoryName: { id: form.categoryName.id, en: form.categoryName.en },
            items,
            order: Number.isNaN(parsedOrder) ? 0 : parsedOrder,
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
                                        {entry.categoryName?.[language] ?? entry.categoryName?.id ?? ''}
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
                            <label htmlFor="skill-cat-id" className={labelClass}>{t('categoryId')}</label>
                            <input id="skill-cat-id" type="text" value={form.categoryName.id}
                                onChange={(e) => setForm({ ...form, categoryName: { ...form.categoryName, id: e.target.value } })}
                                className={inputClass} />
                        </div>
                        <div>
                            <label htmlFor="skill-cat-en" className={labelClass}>{t('categoryEn')}</label>
                            <input id="skill-cat-en" type="text" value={form.categoryName.en}
                                onChange={(e) => setForm({ ...form, categoryName: { ...form.categoryName, en: e.target.value } })}
                                className={inputClass} />
                            {errors.includes('categoryName') ? (
                                <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{t('required')}</p>
                            ) : null}
                        </div>
                        <div>
                            <label htmlFor="skill-items" className={labelClass}>{t('items')}</label>
                            <input id="skill-items" type="text" value={form.items}
                                onChange={(e) => setForm({ ...form, items: e.target.value })}
                                className={inputClass} />
                            {errors.includes('items') ? (
                                <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{t('required')}</p>
                            ) : null}
                        </div>
                        <div>
                            <label htmlFor="skill-order" className={labelClass}>{t('order')}</label>
                            <input id="skill-order" type="number" value={form.order}
                                onChange={(e) => setForm({ ...form, order: e.target.value })}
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
