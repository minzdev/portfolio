/**
 * Memeriksa apakah sebuah nilai dianggap "kosong".
 *
 * Kosong bila: null, undefined, string kosong/whitespace, atau
 * objek LocalizedText yang seluruh variannya kosong/whitespace.
 *
 * @param {*} value - Nilai yang diperiksa.
 * @returns {boolean} True bila nilai dianggap kosong.
 */
function isEmptyValue(value) {
    if (value == null) {
        return true;
    }

    if (typeof value === 'string') {
        return value.trim() === '';
    }

    if (typeof value === 'number') {
        return Number.isNaN(value);
    }

    if (typeof value === 'boolean') {
        return false;
    }

    if (Array.isArray(value)) {
        return value.length === 0;
    }

    if (typeof value === 'object') {
        const values = Object.values(value);
        if (values.length === 0) {
            return true;
        }
        // Terisi bila ada minimal satu sub-nilai yang tidak kosong.
        return values.every((v) => isEmptyValue(v));
    }

    return false;
}

/**
 * Memvalidasi sebuah entri terhadap daftar kolom wajib.
 *
 * Mengembalikan daftar nama kolom wajib yang kosong/whitespace.
 * Daftar kosong berarti entri valid.
 *
 * @param {Object|null|undefined} entry - Objek entri yang divalidasi.
 * @param {string[]} requiredFields - Daftar nama kolom wajib.
 * @returns {string[]} Nama kolom wajib yang kosong.
 */
export function validateEntry(entry, requiredFields) {
    if (!Array.isArray(requiredFields)) {
        return [];
    }

    const source = entry == null ? {} : entry;

    return requiredFields.filter((fieldName) => isEmptyValue(source[fieldName]));
}
