import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { sortByDateDesc, sortByYearDesc } from './sort.js';

// Feature: portfolio-website, Property 2: Untuk setiap daftar entri yang memiliki `startDate`, hasil `sortByDateDesc` merupakan permutasi dari daftar masukan dan terurut menurun, sehingga untuk setiap pasangan entri berurutan, `startDate` entri sebelumnya lebih besar atau sama dengan entri sesudahnya (entri yang masih berlangsung/`null` diperlakukan sebagai paling baru).
// Validates: Requirements 3.3, 5.3
describe('sortByDateDesc - Property 2: Pengurutan entri berbasis tanggal dari terbaru ke terlama', () => {
    // Replika semantik kunci tanggal dari implementasi agar verifikasi sesuai
    // dengan perilaku nyata: null/kosong/tidak valid diperlakukan paling baru.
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
        const safeMonth = Number.isFinite(month) ? month : 1;
        return year * 12 + safeMonth;
    }

    // Generator startDate "YYYY-MM" yang valid.
    const validStartDate = fc
        .tuple(
            fc.integer({ min: 1970, max: 2100 }),
            fc.integer({ min: 1, max: 12 })
        )
        .map(([year, month]) => `${year}-${String(month).padStart(2, '0')}`);

    // startDate yang "kosong"/tidak valid -> diperlakukan paling baru.
    const ongoingOrInvalidStartDate = fc.oneof(
        fc.constant(null),
        fc.constant(undefined),
        fc.constant(''),
        fc.constantFrom(' ', '\t', '\n', '  '),
        fc.constantFrom('bukan-tanggal', 'abcd-ef', 'present')
    );

    // Entri tunggal dengan startDate beragam dan id pembeda untuk uji permutasi.
    const entryArb = fc.record({
        id: fc.integer({ min: 0, max: 1000 }),
        startDate: fc.oneof(validStartDate, ongoingOrInvalidStartDate),
    });

    it('menghasilkan permutasi input yang terurut menurun (entri berlangsung/null paling baru) tanpa memutasi input', () => {
        fc.assert(
            fc.property(
                fc.array(entryArb, { minLength: 0, maxLength: 30 }),
                (entries) => {
                    const snapshot = entries.map((e) => ({ ...e }));
                    const result = sortByDateDesc(entries);

                    // (0) Tidak memutasi input: array asli tetap sama.
                    expect(entries).toEqual(snapshot);

                    // (1) Permutasi: panjang sama dan multiset elemen sama
                    // (dibandingkan berdasarkan identitas/referensi objek).
                    expect(result).toHaveLength(entries.length);
                    expect(refCounts(result)).toEqual(refCounts(entries));

                    // (2) Terurut menurun berdasarkan kunci tanggal yang sama.
                    for (let i = 0; i + 1 < result.length; i += 1) {
                        const prev = dateKey(result[i]?.startDate);
                        const next = dateKey(result[i + 1]?.startDate);
                        expect(prev).toBeGreaterThanOrEqual(next);
                    }
                }
            ),
            { numRuns: 200 }
        );
    });
});

// Feature: portfolio-website, Property 3: Untuk setiap daftar entri yang memiliki `year`, hasil `sortByYearDesc` merupakan permutasi dari daftar masukan dan terurut menurun berdasarkan `year`.
// Validates: Requirements 6.3
describe('sortByYearDesc - Property 3: Pengurutan entri berbasis tahun dari terbaru ke terlama', () => {
    // Replika semantik kunci tahun dari implementasi: year non-finite/hilang
    // diperlakukan sebagai NEGATIVE_INFINITY (paling tua/terakhir).
    function yearKey(year) {
        return Number.isFinite(year) ? year : Number.NEGATIVE_INFINITY;
    }

    // year yang valid (number berhingga).
    const validYear = fc.integer({ min: 1970, max: 2100 });

    // year yang "hilang"/tidak valid -> diperlakukan paling tua.
    const missingOrInvalidYear = fc.oneof(
        fc.constant(null),
        fc.constant(undefined),
        fc.constant(NaN),
        fc.constant(Number.POSITIVE_INFINITY),
        fc.constant(Number.NEGATIVE_INFINITY)
    );

    // Entri tunggal dengan year beragam dan id pembeda untuk uji permutasi.
    const entryArb = fc.record({
        id: fc.integer({ min: 0, max: 1000 }),
        year: fc.oneof(validYear, missingOrInvalidYear),
    });

    it('menghasilkan permutasi input yang terurut menurun berdasarkan year (year hilang/non-finite paling tua) tanpa memutasi input', () => {
        fc.assert(
            fc.property(
                fc.array(entryArb, { minLength: 0, maxLength: 30 }),
                (entries) => {
                    const snapshot = entries.map((e) => ({ ...e }));
                    const result = sortByYearDesc(entries);

                    // (0) Tidak memutasi input: array asli tetap sama.
                    expect(entries).toEqual(snapshot);

                    // (1) Permutasi: panjang sama dan multiset elemen sama
                    // (dibandingkan berdasarkan identitas/referensi objek).
                    expect(result).toHaveLength(entries.length);
                    expect(refCounts(result)).toEqual(refCounts(entries));

                    // (2) Terurut menurun berdasarkan kunci tahun yang sama.
                    for (let i = 0; i + 1 < result.length; i += 1) {
                        const prev = yearKey(result[i]?.year);
                        const next = yearKey(result[i + 1]?.year);
                        expect(prev).toBeGreaterThanOrEqual(next);
                    }
                }
            ),
            { numRuns: 200 }
        );
    });
});

// Menghitung kemunculan tiap elemen berdasarkan identitas objek untuk
// membuktikan kesamaan multiset (permutasi) tanpa bergantung pada urutan.
function refCounts(arr) {
    const map = new Map();
    for (const item of arr) {
        map.set(item, (map.get(item) ?? 0) + 1);
    }
    return map;
}
