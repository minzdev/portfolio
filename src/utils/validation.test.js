import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { validateEntry } from './validation.js';

// Feature: portfolio-website, Property 6: Untuk setiap entri konten dan himpunan kolom wajib, `validateEntry` mengembalikan daftar yang berisi tepat kolom-kolom wajib yang kosong/whitespace; daftar kosong jika dan hanya jika seluruh kolom wajib terisi (entri valid).
// Validates: Requirements 10.6
describe('validateEntry - Property 6: Validasi menolak tepat kolom wajib yang kosong', () => {
    // Replika semantik isEmptyValue dari implementasi agar verifikasi sesuai
    // dengan perilaku nyata: null/undefined, string kosong/whitespace, NaN,
    // array kosong, dan objek yang seluruh sub-nilainya kosong -> kosong.
    // Number bukan-NaN dan boolean -> tidak kosong.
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
            return values.every((v) => isEmptyValue(v));
        }
        return false;
    }

    // Generator nilai yang dianggap "kosong" oleh isEmptyValue.
    const emptyValueArb = fc.oneof(
        fc.constant(null),
        fc.constant(undefined),
        fc.constant(''),
        fc.stringOf(fc.constantFrom(' ', '\t', '\n', '\r'), { minLength: 1, maxLength: 5 }),
        fc.constant(NaN),
        fc.constant([]),
        fc.constant({}),
        fc.constant({ id: '', en: '   ' })
    );

    // Generator nilai yang dianggap "tidak kosong" oleh isEmptyValue.
    const nonEmptyValueArb = fc.oneof(
        fc.string({ minLength: 1, maxLength: 20 }).filter((s) => s.trim() !== ''),
        fc.integer().filter((n) => !Number.isNaN(n)),
        fc.boolean(),
        fc.array(fc.integer(), { minLength: 1, maxLength: 5 }),
        fc.record({ id: fc.constant('teks'), en: fc.constant('text') })
    );

    // Nama-nama kolom unik untuk membangun entri.
    const fieldNameArb = fc.string({ minLength: 1, maxLength: 12 }).filter((s) => s.trim() !== '');

    it('mengembalikan tepat kolom wajib yang kosong; daftar kosong iff semua kolom wajib terisi', () => {
        fc.assert(
            fc.property(
                // Himpunan nama kolom unik untuk dijadikan kolom wajib.
                fc.uniqueArray(fieldNameArb, { minLength: 0, maxLength: 8 }),
                // Nama kolom tambahan (non-wajib) yang juga unik.
                fc.uniqueArray(fieldNameArb, { minLength: 0, maxLength: 5 }),
                // Seed acak untuk menentukan emptiness tiap kolom + nilainya.
                fc.infiniteStream(fc.boolean()),
                fc.infiniteStream(emptyValueArb),
                fc.infiniteStream(nonEmptyValueArb),
                (requiredRaw, extraRaw, emptyFlags, emptyVals, nonEmptyVals) => {
                    // Pastikan kolom non-wajib tidak beririsan dengan kolom wajib.
                    const requiredSet = new Set(requiredRaw);
                    const extraFields = extraRaw.filter((f) => !requiredSet.has(f));

                    const flagIt = emptyFlags[Symbol.iterator]();
                    const emptyIt = emptyVals[Symbol.iterator]();
                    const nonEmptyIt = nonEmptyVals[Symbol.iterator]();

                    const entry = {};
                    const expectedEmpty = [];

                    // Kolom wajib: campur kosong dan tidak kosong.
                    for (const field of requiredRaw) {
                        const makeEmpty = flagIt.next().value;
                        if (makeEmpty) {
                            entry[field] = emptyIt.next().value;
                            expectedEmpty.push(field);
                        } else {
                            entry[field] = nonEmptyIt.next().value;
                        }
                    }

                    // Kolom non-wajib: nilai apa pun, tidak boleh memengaruhi hasil.
                    for (const field of extraFields) {
                        entry[field] = flagIt.next().value
                            ? emptyIt.next().value
                            : nonEmptyIt.next().value;
                    }

                    const result = validateEntry(entry, requiredRaw);

                    // (1) Hasil berisi tepat kolom wajib yang kosong (bandingan tanpa urutan).
                    expect(new Set(result)).toEqual(new Set(expectedEmpty));
                    expect(result).toHaveLength(expectedEmpty.length);

                    // (2) Setiap kolom pada hasil adalah kolom wajib yang memang kosong.
                    for (const field of result) {
                        expect(requiredSet.has(field)).toBe(true);
                        expect(isEmptyValue(entry[field])).toBe(true);
                    }

                    // (3) Daftar kosong jika dan hanya jika semua kolom wajib terisi.
                    const allFilled = requiredRaw.every((f) => !isEmptyValue(entry[f]));
                    expect(result.length === 0).toBe(allFilled);
                }
            ),
            { numRuns: 200 }
        );
    });
});
