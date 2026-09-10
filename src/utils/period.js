/**
 * Helper format periode untuk entri yang memiliki rentang tanggal "YYYY-MM".
 *
 * Digunakan oleh bagian Pengalaman dan Pendidikan untuk menampilkan periode
 * dalam bentuk "startDate – endDate". Bila `endDate` null/kosong, entri
 * dianggap masih berlangsung sehingga ditampilkan "Sekarang"/"Present"
 * sesuai bahasa aktif. (Persyaratan 3.2, 5.2)
 */

/**
 * Label "masih berlangsung" per bahasa.
 *
 * @type {Record<'id'|'en', string>}
 */
const ONGOING_LABEL = {
    id: 'Sekarang',
    en: 'Present',
};

/**
 * Membentuk string periode dari `startDate` dan `endDate`.
 *
 * Mengembalikan "start – end" bila keduanya tersedia; bila `endDate`
 * null/kosong, menggunakan label "Sekarang"/"Present" sesuai bahasa aktif.
 * Bila `startDate` kosong, hanya bagian akhir yang ditampilkan.
 *
 * @param {string|null|undefined} startDate - Tanggal mulai "YYYY-MM".
 * @param {string|null|undefined} endDate - Tanggal selesai "YYYY-MM" atau null.
 * @param {'id'|'en'} language - Bahasa aktif untuk label "masih berlangsung".
 * @returns {string} Representasi periode siap tampil.
 */
export function formatPeriod(startDate, endDate, language) {
    const start = typeof startDate === 'string' ? startDate.trim() : '';

    const hasEnd = typeof endDate === 'string' && endDate.trim() !== '';
    const end = hasEnd ? endDate.trim() : (ONGOING_LABEL[language] ?? ONGOING_LABEL.id);

    if (start === '') {
        return end;
    }

    return `${start} – ${end}`;
}
