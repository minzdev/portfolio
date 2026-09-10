import { DEFAULT_LANGUAGE } from './constants.js';

/**
 * Mengambil teks dari sebuah LocalizedText sesuai bahasa aktif.
 *
 * Mengembalikan teks bahasa aktif bila ada isinya (tidak kosong setelah
 * di-trim). Bila kosong/tidak tersedia, jatuh kembali ke teks bahasa bawaan
 * (`id`). Bila field null/undefined, mengembalikan string kosong.
 *
 * @param {import('./types.js').LocalizedText|null|undefined} field - Objek teks dwibahasa.
 * @param {string} activeLang - Kode bahasa aktif (mis. 'id' atau 'en').
 * @param {string} [defaultLang='id'] - Kode bahasa bawaan untuk fallback.
 * @returns {string} Teks yang telah diselesaikan.
 */
export function resolveLocalizedText(field, activeLang, defaultLang = DEFAULT_LANGUAGE) {
    if (field == null) {
        return '';
    }

    const active = field[activeLang];
    if (typeof active === 'string' && active.trim() !== '') {
        return active;
    }

    const fallback = field[defaultLang];
    if (typeof fallback === 'string' && fallback.trim() !== '') {
        return fallback;
    }

    return '';
}
