/**
 * Fungsi pengurutan murni untuk entri konten.
 *
 * Semua fungsi tidak memutasi input; mengembalikan array baru yang
 * merupakan permutasi dari input.
 */

/**
 * Mengubah startDate menjadi nilai sebanding untuk pengurutan menurun.
 * startDate null/kosong/tidak valid diperlakukan paling baru (nilai tak hingga).
 *
 * @param {string|null|undefined} startDate - Tanggal "YYYY-MM".
 * @returns {number} Nilai numerik untuk perbandingan.
 */
function dateKey(startDate) {
    if (typeof startDate !== 'string' || startDate.trim() === '') {
        return Number.POSITIVE_INFINITY;
    }

    const [yearStr, monthStr] = startDate.split('-');
    const year = Number(yearStr);
    const month = Number(monthStr);

    if (!Number.isFinite(year)) {
        return Number.POSITIVE_INFINITY;
    }

    // Bulan opsional; default 1 bila tidak ada/valid.
    const safeMonth = Number.isFinite(month) ? month : 1;
    return year * 12 + safeMonth;
}

/**
 * Mengurutkan entri menurun berdasarkan `startDate` (terbaru ke terlama).
 * Entri dengan `startDate` null/kosong diperlakukan sebagai paling baru.
 * Tidak memutasi input.
 *
 * @template {{ startDate?: string|null }} T
 * @param {T[]} entries - Daftar entri yang memiliki `startDate` "YYYY-MM".
 * @returns {T[]} Array baru yang terurut menurun.
 */
export function sortByDateDesc(entries) {
    if (!Array.isArray(entries)) {
        return [];
    }

    return [...entries].sort((a, b) => dateKey(b?.startDate) - dateKey(a?.startDate));
}

/**
 * Mengurutkan entri menurun berdasarkan `year` (terbaru ke terlama).
 * Tidak memutasi input.
 *
 * @template {{ year?: number }} T
 * @param {T[]} entries - Daftar entri yang memiliki `year` (number).
 * @returns {T[]} Array baru yang terurut menurun.
 */
export function sortByYearDesc(entries) {
    if (!Array.isArray(entries)) {
        return [];
    }

    return [...entries].sort((a, b) => {
        const yearA = Number.isFinite(a?.year) ? a.year : Number.NEGATIVE_INFINITY;
        const yearB = Number.isFinite(b?.year) ? b.year : Number.NEGATIVE_INFINITY;
        return yearB - yearA;
    });
}
