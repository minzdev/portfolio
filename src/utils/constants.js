/**
 * Konstanta bahasa dan tema untuk aplikasi.
 */

/** Nilai bahasa yang didukung. */
export const LANGUAGES = Object.freeze({
    ID: 'id',
    EN: 'en',
});

/** Daftar kode bahasa yang valid. */
export const LANGUAGE_VALUES = Object.freeze([LANGUAGES.ID, LANGUAGES.EN]);

/** Bahasa bawaan aplikasi. */
export const DEFAULT_LANGUAGE = LANGUAGES.ID;

/** Nilai tema yang didukung. */
export const THEMES = Object.freeze({
    LIGHT: 'light',
    DARK: 'dark',
});

/** Daftar nilai tema yang valid. */
export const THEME_VALUES = Object.freeze([THEMES.LIGHT, THEMES.DARK]);

/** Tema bawaan aplikasi. */
export const DEFAULT_THEME = THEMES.LIGHT;
