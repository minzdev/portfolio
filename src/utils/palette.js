/**
 * Palet warna teks/latar untuk Tema_Terang dan Tema_Gelap.
 *
 * Sumber tunggal kebenaran (single source of truth) untuk warna tema:
 * nilai di sini direferensikan oleh `tailwind.config.js` sekaligus
 * diekspor sebagai data palet yang dapat diuji (Persyaratan 11.4).
 *
 * Setiap pasangan warna teks terhadap latar harus memenuhi rasio
 * kontras WCAG minimal 4.5:1 pada kedua tema.
 */

import { THEMES } from './constants.js';

/**
 * Definisi warna tema dalam format hex.
 * Dipakai sebagai nilai warna Tailwind (theme.extend.colors).
 */
export const THEME_COLORS = Object.freeze({
    light: Object.freeze({
        background: '#eef3ec', // kertas phosphor terang
        text: '#0a140d', // teks utama terang
        muted: '#2f4a38', // teks sekunder terang
    }),
    dark: Object.freeze({
        background: '#020604', // latar terminal matrix
        text: '#33ff66', // hijau phosphor utama
        muted: '#9df0b4', // hijau muda untuk sekunder
    }),
});

/**
 * Daftar pasangan warna teks/latar yang harus memenuhi ambang kontras.
 * Diekspor sebagai data yang dapat diuji oleh property/unit test.
 *
 * @type {ReadonlyArray<{ theme: string, name: string, text: string, background: string }>}
 */
export const CONTRAST_PAIRS = Object.freeze([
    Object.freeze({
        theme: THEMES.LIGHT,
        name: 'text-on-background',
        text: THEME_COLORS.light.text,
        background: THEME_COLORS.light.background,
    }),
    Object.freeze({
        theme: THEMES.LIGHT,
        name: 'muted-on-background',
        text: THEME_COLORS.light.muted,
        background: THEME_COLORS.light.background,
    }),
    Object.freeze({
        theme: THEMES.DARK,
        name: 'text-on-background',
        text: THEME_COLORS.dark.text,
        background: THEME_COLORS.dark.background,
    }),
    Object.freeze({
        theme: THEMES.DARK,
        name: 'muted-on-background',
        text: THEME_COLORS.dark.muted,
        background: THEME_COLORS.dark.background,
    }),
]);
