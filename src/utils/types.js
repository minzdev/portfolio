/**
 * Definisi tipe data inti untuk Portfolio Website (JSDoc).
 *
 * File ini hanya berisi dokumentasi tipe (typedef) untuk membantu
 * autocomplete dan keterlacakan. Tidak ada kode runtime yang diekspor.
 */

/**
 * Teks dwibahasa (Indonesia & Inggris).
 * @typedef {Object} LocalizedText
 * @property {string} id - Teks dalam Bahasa Indonesia.
 * @property {string} en - Teks dalam Bahasa Inggris.
 */

/**
 * Informasi kontak pada profil.
 * @typedef {Object} Contact
 * @property {string} location - Lokasi (kota/wilayah).
 * @property {string} phone - Nomor telepon.
 * @property {string} email - Alamat email.
 */

/**
 * Profil utama (nama, ringkasan, kontak). Tanpa foto pribadi.
 * @typedef {Object} Profile
 * @property {string} name - Nama lengkap.
 * @property {LocalizedText} summary - Ringkasan singkat dwibahasa.
 * @property {Contact} contact - Informasi kontak.
 */

/**
 * Bagian "Tentang Saya".
 * @typedef {Object} About
 * @property {LocalizedText} body - Narasi tentang diri (dwibahasa).
 */

/**
 * Entri pengalaman kerja.
 * @typedef {Object} Experience
 * @property {string} id - Identifikator unik entri.
 * @property {LocalizedText} jobTitle - Jabatan (dwibahasa).
 * @property {string} company - Nama perusahaan.
 * @property {string} startDate - Tanggal mulai dalam format "YYYY-MM".
 * @property {string|null} endDate - Tanggal selesai "YYYY-MM", atau null bila masih berjalan.
 * @property {LocalizedText} description - Deskripsi tugas (dwibahasa).
 */

/**
 * Kategori keahlian beserta daftar item.
 * @typedef {Object} SkillCategory
 * @property {string} id - Identifikator unik kategori.
 * @property {LocalizedText} categoryName - Nama kategori (dwibahasa).
 * @property {string[]} items - Daftar keahlian dalam kategori.
 * @property {number} order - Urutan tampil kategori.
 */

/**
 * Entri pendidikan.
 * @typedef {Object} Education
 * @property {string} id - Identifikator unik entri.
 * @property {string} institution - Nama institusi.
 * @property {LocalizedText} program - Program/jurusan (dwibahasa).
 * @property {string} startDate - Tanggal mulai dalam format "YYYY-MM".
 * @property {string|null} endDate - Tanggal selesai "YYYY-MM", atau null bila masih berjalan.
 */

/**
 * Entri sertifikasi.
 * @typedef {Object} Certification
 * @property {string} id - Identifikator unik entri.
 * @property {string} name - Nama sertifikasi.
 * @property {string} issuer - Lembaga penerbit.
 * @property {number} year - Tahun perolehan.
 */

export { };
