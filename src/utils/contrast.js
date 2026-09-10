/**
 * Perhitungan rasio kontras warna menurut WCAG 2.x.
 *
 * Digunakan untuk memverifikasi bahwa pasangan warna teks/latar pada
 * Tema_Terang maupun Tema_Gelap memenuhi rasio minimal 4.5:1
 * (Persyaratan 11.4).
 */

/** Ambang rasio kontras minimal WCAG untuk teks normal (AA). */
export const MIN_CONTRAST_RATIO = 4.5;

/**
 * Mengurai warna hex menjadi kanal sRGB (0-255).
 * Mendukung format `#rgb` dan `#rrggbb` (dengan atau tanpa `#`).
 *
 * @param {string} hex - Warna hex, mis. "#1f2937" atau "fff".
 * @returns {{ r: number, g: number, b: number }} Kanal merah, hijau, biru.
 */
function parseHex(hex) {
    if (typeof hex !== 'string') {
        throw new TypeError('Warna hex harus berupa string.');
    }

    let value = hex.trim().replace(/^#/, '');

    // Bentuk singkat #rgb -> #rrggbb.
    if (value.length === 3) {
        value = value
            .split('')
            .map((c) => c + c)
            .join('');
    }

    if (!/^[0-9a-fA-F]{6}$/.test(value)) {
        throw new Error(`Format warna hex tidak valid: "${hex}".`);
    }

    return {
        r: parseInt(value.slice(0, 2), 16),
        g: parseInt(value.slice(2, 4), 16),
        b: parseInt(value.slice(4, 6), 16),
    };
}

/**
 * Mengubah nilai kanal sRGB (0-1) menjadi nilai linear sesuai WCAG.
 *
 * @param {number} channel - Nilai kanal ternormalisasi (0-1).
 * @returns {number} Nilai linear kanal.
 */
function linearize(channel) {
    return channel <= 0.03928
        ? channel / 12.92
        : Math.pow((channel + 0.055) / 1.055, 2.4);
}

/**
 * Menghitung luminans relatif (relative luminance) sebuah warna hex
 * menurut formula WCAG 2.x.
 *
 * @param {string} hex - Warna hex.
 * @returns {number} Luminans relatif dalam rentang 0-1.
 */
export function relativeLuminance(hex) {
    const { r, g, b } = parseHex(hex);
    const R = linearize(r / 255);
    const G = linearize(g / 255);
    const B = linearize(b / 255);
    return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

/**
 * Menghitung rasio kontras WCAG antara dua warna hex.
 * Rasio berada pada rentang 1:1 (identik) hingga 21:1 (hitam vs putih).
 *
 * @param {string} hexA - Warna pertama (mis. teks).
 * @param {string} hexB - Warna kedua (mis. latar).
 * @returns {number} Rasio kontras (>= 1).
 */
export function contrastRatio(hexA, hexB) {
    const lumA = relativeLuminance(hexA);
    const lumB = relativeLuminance(hexB);
    const lighter = Math.max(lumA, lumB);
    const darker = Math.min(lumA, lumB);
    return (lighter + 0.05) / (darker + 0.05);
}
