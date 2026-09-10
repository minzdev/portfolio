import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { resolveLocalizedText } from './localize.js';
import { LANGUAGE_VALUES, DEFAULT_LANGUAGE } from './constants.js';

// Feature: portfolio-website, Property 1: Pemilihan dan fallback teks dwibahasa
// Validates: Requirements 2.2, 8.2, 8.3, 8.7
describe('resolveLocalizedText - Property 1: Pemilihan dan fallback teks dwibahasa', () => {
    // Teks "kosong" = string kosong atau hanya berisi spasi/whitespace.
    const whitespaceText = fc
        .stringOf(fc.constantFrom(' ', '\t', '\n', '\r'), { minLength: 0, maxLength: 5 });

    // Teks "tidak kosong" = mengandung minimal satu karakter non-whitespace setelah di-trim.
    const nonEmptyText = fc
        .string({ minLength: 1, maxLength: 30 })
        .filter((s) => s.trim() !== '');

    it('mengembalikan teks bahasa aktif jika tidak kosong; jika kosong, jatuh ke teks bahasa bawaan (id)', () => {
        fc.assert(
            fc.property(
                fc.constantFrom(...LANGUAGE_VALUES), // bahasa aktif mana pun
                nonEmptyText, // kandidat teks bahasa aktif (non-kosong)
                fc.oneof(nonEmptyText, whitespaceText), // teks bahasa aktif bisa kosong/whitespace
                nonEmptyText, // teks bahasa bawaan (id) yang non-kosong
                (activeLang, activeNonEmpty, activeMaybeEmpty, defaultNonEmpty) => {
                    const defaultLang = DEFAULT_LANGUAGE;

                    // Kasus A: teks bahasa aktif tidak kosong -> kembalikan teks bahasa aktif.
                    const fieldActiveFilled = {
                        [defaultLang]: defaultNonEmpty,
                        [activeLang]: activeNonEmpty,
                    };
                    expect(resolveLocalizedText(fieldActiveFilled, activeLang, defaultLang))
                        .toBe(activeNonEmpty);

                    // Kasus B: teks bahasa aktif kosong/whitespace -> jatuh ke teks bahasa bawaan (id).
                    // Hanya relevan ketika bahasa aktif berbeda dari bahasa bawaan; jika sama,
                    // field bahasa aktif dan bawaan adalah kolom yang sama.
                    if (activeLang !== defaultLang) {
                        const fieldActiveEmpty = {
                            [defaultLang]: defaultNonEmpty,
                            [activeLang]: activeMaybeEmpty.trim() === '' ? activeMaybeEmpty : '',
                        };
                        expect(resolveLocalizedText(fieldActiveEmpty, activeLang, defaultLang))
                            .toBe(defaultNonEmpty);
                    }
                }
            ),
            { numRuns: 200 }
        );
    });
});
