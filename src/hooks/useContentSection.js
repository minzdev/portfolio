/**
 * Hook pengambilan data per Bagian_Konten melalui Data Access Layer.
 *
 * Hook ini membungkus `contentService` dan menyediakan state `loading` serta
 * `error` per bagian, sehingga kegagalan pada satu bagian tidak memutus
 * rendering bagian lain. Menyediakan fungsi `reload` untuk memuat ulang.
 * (Persyaratan 1.2, 3.1, 5.1, 6.1)
 */

import { useCallback, useEffect, useState } from 'react';
import { getSection, listEntries } from '../services/contentService.js';

/**
 * @template T
 * @typedef {Object} ContentSectionState
 * @property {T|null} data - Data hasil pengambilan; null sebelum selesai atau bila gagal.
 * @property {boolean} loading - True selama proses pengambilan berlangsung.
 * @property {Error|null} error - Galat yang tertangkap, atau null bila tidak ada.
 * @property {() => void} reload - Memicu pengambilan ulang data.
 */

/**
 * Mengambil data sebuah bagian konten dari `Content_Store`.
 *
 * Saat `mode` bernilai `'doc'`, hook memanggil `getSection(path)` untuk membaca
 * satu dokumen tunggal. Saat `mode` bernilai `'collection'` (bawaan), hook
 * memanggil `listEntries(path)` untuk membaca seluruh dokumen koleksi.
 * Galat ditangkap ke dalam state `error` tanpa dilempar. (Persyaratan 1.2, 3.1, 5.1, 6.1)
 *
 * @param {string} path - Path koleksi/bagian pada Firestore (mis. `experience`, `profile`).
 * @param {{ mode?: 'doc'|'collection' }} [options] - Opsi pengambilan data.
 * @returns {ContentSectionState<*>} State data, loading, error, dan fungsi reload.
 */
export function useContentSection(path, { mode = 'collection' } = {}) {
    const [data, setData] = useState(/** @type {*} */(null));
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(/** @type {Error|null} */(null));

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const result = mode === 'doc'
                ? await getSection(path)
                : await listEntries(path);
            setData(result);
        } catch (err) {
            setError(err instanceof Error ? err : new Error(String(err)));
            setData(null);
        } finally {
            setLoading(false);
        }
    }, [path, mode]);

    useEffect(() => {
        let active = true;

        setLoading(true);
        setError(null);

        (async () => {
            try {
                const result = mode === 'doc'
                    ? await getSection(path)
                    : await listEntries(path);
                if (active) {
                    setData(result);
                }
            } catch (err) {
                if (active) {
                    setError(err instanceof Error ? err : new Error(String(err)));
                    setData(null);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        })();

        return () => {
            active = false;
        };
    }, [path, mode]);

    /** Memicu pengambilan ulang data secara manual. */
    const reload = useCallback(() => {
        load();
    }, [load]);

    return { data, loading, error, reload };
}
