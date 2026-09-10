import { describe, it, expect } from 'vitest';

// Feature: portfolio-website
// Smoke test pasca-penyebaran (post-deployment) untuk Firebase Hosting.
//
// Memverifikasi bahwa setelah penyebaran, URL root (`/`) yang disajikan
// Firebase Hosting mengembalikan halaman portofolio. Karena aplikasi adalah
// Single Page Application yang disajikan secara statis, Hosting mengembalikan
// shell `index.html` pada URL root (dan menulis-ulang seluruh rute ke
// `index.html` sesuai `firebase.json`). Test ini memeriksa penanda shell
// halaman portofolio pada respons HTML root.
//
// Validates: Requirements 12.1, 12.2
//
// Test ini hanya berjalan ketika URL penyebaran disediakan melalui variabel
// lingkungan `DEPLOY_URL` (atau `SMOKE_URL`). Pada eksekusi suite lokal tanpa
// penyebaran, test dilewati (skip) agar tidak menggagalkan build. Contoh:
//   DEPLOY_URL=https://<project>.web.app npm test

/** URL penyebaran yang akan diuji; berasal dari lingkungan CI/penyebaran. */
const DEPLOY_URL = process.env.DEPLOY_URL ?? process.env.SMOKE_URL ?? '';

/** Penanda yang harus muncul pada shell HTML halaman portofolio. */
const PORTFOLIO_MARKERS = [
    '<div id="root">', // titik pemasangan React SPA
    'Portfolio - Suparman', // judul halaman portofolio
];

/**
 * Membangun URL root yang dinormalkan dari URL penyebaran yang diberikan.
 *
 * @param {string} base - URL penyebaran dasar.
 * @returns {string} URL root (`/`) yang dinormalkan.
 */
function rootUrl(base) {
    return new URL('/', base).toString();
}

// Lewati seluruh suite bila tidak ada URL penyebaran (eksekusi lokal biasa).
const describeDeploy = DEPLOY_URL ? describe : describe.skip;

describeDeploy('Smoke test pasca-penyebaran Firebase Hosting', () => {
    // URL root tersedia dan mengembalikan respons HTML yang berhasil.
    // (Persyaratan 12.1)
    it('URL root tersedia dan mengembalikan HTML (Persyaratan 12.1)', async () => {
        const response = await fetch(rootUrl(DEPLOY_URL));

        expect(response.ok).toBe(true);
        expect(response.status).toBe(200);
        expect(response.headers.get('content-type') ?? '').toContain('text/html');
    });

    // URL root mengembalikan halaman utama portofolio (shell SPA dengan
    // penanda halaman portofolio). (Persyaratan 12.2)
    it('URL root mengembalikan halaman portofolio (Persyaratan 12.2)', async () => {
        const response = await fetch(rootUrl(DEPLOY_URL));
        const html = await response.text();

        for (const marker of PORTFOLIO_MARKERS) {
            expect(html).toContain(marker);
        }
    });
});
