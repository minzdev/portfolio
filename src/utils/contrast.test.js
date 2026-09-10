import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { contrastRatio, MIN_CONTRAST_RATIO } from './contrast.js';
import { CONTRAST_PAIRS } from './palette.js';

// Feature: portfolio-website, Property 7: Untuk setiap pasangan warna teks dan latar yang ditetapkan dalam palet Tema_Terang maupun Tema_Gelap, rasio kontras WCAG yang dihitung dari kedua warna tersebut lebih besar atau sama dengan 4.5:1.
// Validates: Requirements 11.4
describe('contrastRatio - Property 7: Rasio kontras memenuhi ambang aksesibilitas', () => {
    it('setiap pasangan warna teks/latar pada Tema_Terang dan Tema_Gelap memenuhi rasio kontras minimal 4.5:1', () => {
        fc.assert(
            fc.property(
                // Pilih pasangan warna mana pun dari palet yang ditetapkan.
                fc.constantFrom(...CONTRAST_PAIRS),
                (pair) => {
                    const ratio = contrastRatio(pair.text, pair.background);
                    expect(ratio).toBeGreaterThanOrEqual(MIN_CONTRAST_RATIO);
                }
            ),
            { numRuns: 200 }
        );
    });
});
