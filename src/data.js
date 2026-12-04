// Satu sumber data — gampang diedit, anti lorem.
export const profile = {
  name: "Suparman",
  role: "Web Developer",
  tagline: "Junior Web Developer & Analis Program",
  location: "Jakarta Selatan, DKI Jakarta",
  phone: "+62 857 9752 2591",
  email: "suparman0921@gmail.com",
  github: "minzdev",
  tag: "WEB DEVELOPER & ANALIS PROGRAM",
  headline: "Membangun web yang bersih, cepat, dan mudah dirawat.",
  desc: "Lulusan S1 Teknologi Informasi bersertifikasi kompetensi Junior Web Developer dan Analis Program, serta alumni DBS Foundation Coding Camp (Fullstack: Front-End & Back-End). Memiliki keahlian dalam mengintegrasikan solusi digital modern dan manajemen Keuangan & Perpajakan.",
};

export const nav = [
  { label: "Beranda", href: "/" },
  { label: "Tentang", href: "/tentang" },
  { label: "Karya", href: "/karya" },
  { label: "Kredensial", href: "/kredensial" },
  { label: "Layanan", href: "/layanan" },
  { label: "Kontak", href: "/kontak" },
];

export const stats = [
  { value: "3+", label: "Tahun\nNgoding" },
  { value: "12+", label: "Proyek\nSelesai" },
  { value: "98", label: "Skor\nLighthouse" },
];

export const techGroups = [
  {
    title: "Software Engineering",
    items: ["JavaScript", "React.js", "Node.js", "Python", "Laravel", "MySQL", "Firebase", "Tailwind CSS", "Framer Motion", "RESTful API"],
  },
  {
    title: "Mobile Development",
    items: ["Android Development (React Native)", "Expo Go"],
  },
  {
    title: "Finance & Taxation",
    items: ["Accounting", "Manajemen e-Faktur", "e-Bupot", "Coretax"],
  },
  {
    title: "Tax Compliance",
    items: ["Pelaporan PPh 21", "Pelaporan PPh 23", "Pelaporan PPN", "Pelaporan PPh Badan"],
  },
  {
    title: "Corporate Administration",
    items: ["Cash Management (Internet Banking)", "Administrasi BPJS Kesehatan", "Administrasi BPJS Ketenagakerjaan"],
  },
  {
    title: "Productivity & Creative",
    items: ["Microsoft Office (Excel, Word, Power Point)", "Creative Design (Canva)", "Video Editing (CapCut)"],
  },
  {
    title: "Hardware & Systems",
    items: ["Perakitan Komputer (PC Assembling)", "Troubleshooting Perangkat Keras", "Konfigurasi Jaringan/OS"],
  },
];

export const services = [
  {
    title: "Company Profile",
    desc: "Website cepat, SEO-ready, multi-bahasa, form langsung ke WhatsApp.",
  },
  {
    title: "Sistem Informasi",
    desc: "Modul surat, arsip, presensi, dan rekap dalam satu dasbor admin.",
  },
  {
    title: "E-Commerce / UMKM Web",
    desc: "Katalog produk, keranjang belanja, dan order via WhatsApp untuk UMKM.",
  },
  {
    title: "Maintenance",
    desc: "Optimasi kecepatan, backup, dan perbaikan bug yang tenang.",
  },
];

export const works = [
  {
    year: "2026",
    cat: "Sistem Informasi",
    title: "E-Cash — Kasir, Stok & Laporan",
    desc: "Aplikasi kasir (POS), manajemen stok barang, dan laporan transaksi penjualan untuk operasional usaha.",
    stack: ["React", "Tailwind CSS", "Vite"],
    link: "https://ecashgiarva.netlify.app/",
  },
  {
    year: "2026",
    cat: "Sistem Informasi",
    title: "MyEkonomi - Personal Money Tracker",
    desc: "Aplikasi catat keuangan pribadi dengan login, rekap pemasukan dan pengeluaran.",
    stack: ["React", "Firebase", "Tailwind CSS", "Vite"],
    link: "https://myekonomi.netlify.app/login",
  },
  {
    year: "2025",
    cat: "Database Web",
    title: "7KCOM - Seven Knights Counter & Combo Database",
    desc: "Database counter meta dan kombo hero Seven Knights untuk susun formasi PvP Arena.",
    stack: ["React", "Firebase", "Tailwind CSS", "Vite"],
    link: "https://7kcom.netlify.app/",
  },
  {
    year: "2025",
    cat: "UMKM Web",
    title: "Moco Mochi Bread Solo",
    desc: "Web UMKM roti mochi asal Solo dengan katalog rasa dan pemesanan simpel.",
    stack: ["React", "Tailwind CSS", "Vite"],
    link: "https://mocomochi.netlify.app/",
  },
  {
    year: "2024",
    cat: "E-Commerce",
    title: "Giarva E-Commerce - Toko Online Susu Etawa",
    desc: "Website e-commerce full-stack untuk penjualan susu etawa Giarva dengan integrasi payment gateway Midtrans.",
    stack: ["React", "Node.js", "Tailwind CSS", "Firebase", "Midtrans"],
    link: "https://susugiarva.netlify.app/",
  },
  {
    year: "2024",
    cat: "Company Profile",
    title: "Company Profile PT Gedhong Kencono Mulyo",
    desc: "Website company profile modern dan responsif untuk PT Gedhong Kencono Mulyo dengan tampilan profesional, animasi halus, dan optimasi SEO.",
    stack: ["React", "Tailwind CSS", "Framer Motion", "Firebase", "Vite"],
    link: "https://gedhongkencono.netlify.app/",
  },
  {
    year: "2024",
    cat: "Company Profile",
    title: "Company Profile PT Magati Unggul",
    desc: "Website company profile profesional untuk PT Magati Unggul, perusahaan di bidang industri dan manufaktur.",
    stack: ["React", "Tailwind CSS", "Vite", "Spreadsheets"],
    link: "https://magatiunggul.netlify.app/",
  },
];

export const experience = [
  {
    date: "Agustus 2026 – Februari 2027",
    title: "Penata Kelola Sistem dan Teknologi Informasi (Bidang Perencanaan)",
    org: "Sekretariat BPSDM Perhubungan · Kementerian Perhubungan",
    bullets: [
      "Bertanggung jawab dalam merancang, mengembangkan, dan memelihara sistem informasi berbasis web untuk pengumpulan data peserta, lulusan diklat, dan data penyerapan kerja alumni.",
      "Mengelola dan mendistribusikan sistem yang digunakan secara aktif oleh lebih dari 25 unit kerja di bawah naungan BPSDM Perhubungan Kementerian Perhubungan.",
      "Membuat dan menyusun dokumentasi teknis, panduan pengguna, serta laporan evaluasi pengembangan sistem secara berkala.",
      "Mengelola, memvalidasi, dan mengintegrasikan data peserta dan lulusan guna memastikan keakuratan informasi untuk mendukung pengambilan keputusan strategis organisasi.",
      "Memberikan dukungan teknis (IT Support) dan pengujian aplikasi (system testing) guna memastikan kelancaran operasional dan keamanan sistem informasi.",
    ],
  },
  {
    date: "Februari 2025 – Juli 2025",
    title: "Back End & Front End Developer (Internship)",
    org: "Dicoding x DBS Foundation",
    bullets: [
      "Bertanggung jawab dalam merancang dan membangun arsitektur aplikasi web untuk platform rekomendasi olahraga.",
      "Mengembangkan antarmuka pengguna (UI) yang responsif dan interaktif menggunakan standar JavaScript, memastikan performa aplikasi yang optimal di berbagai perangkat.",
      "Membangun layanan back-end yang kokoh untuk menangani manajemen data pengguna, autentikasi, dan logika bisnis aplikasi.",
      "Berkolaborasi dengan tim Machine Learning untuk mengintegrasikan model rekomendasi ke dalam aplikasi web melalui pengembangan RESTful API, memastikan aliran data yang seamless antara model AI dan pengguna.",
      "Mengimplementasikan manajemen state yang efisien dan integrasi data eksternal untuk menyajikan konten rekomendasi secara real-time.",
    ],
  },
  {
    date: "Agustus 2021 – Agustus 2024",
    title: "Staff Finance",
    org: "PT. Magati Unggul",
    bullets: [
      "Bertanggung jawab atas administrasi perpajakan perusahaan (PPN, PPh 21, PPh Badan) serta berpengalaman dalam adaptasi dan konfigurasi teknis sistem administrasi perpajakan terbaru (Coretax).",
      "Mengelola penagihan perusahaan melalui penerbitan invoice serta pengelolaan e-Faktur dan e-Bupot (Pajak Penghasilan Pasal 21/23) secara akurat untuk memastikan kepatuhan pelaporan pajak.",
      "Menyusun laporan keuangan bulanan dan tahunan serta mengelola operasional arus kas perusahaan melalui sistem Corporate Internet Banking.",
      "Mengelola administrasi kepesertaan BPJS Kesehatan dan BPJS Ketenagakerjaan, mencakup pendaftaran, mutasi karyawan, hingga pelaporan iuran rutin.",
      "Bertindak sebagai Administrator Tender dalam menyiapkan dokumen administratif dan teknis untuk keperluan pengadaan barang/jasa perusahaan.",
    ],
  },
  {
    date: "Maret 2018 – Mei 2018",
    title: "Hardware & System Engineer (Internship)",
    org: "CV. Salafindo",
    bullets: [
      "Melakukan perakitan komponen perangkat keras (PC) dari berbagai spesifikasi, memastikan integritas fisik dan kompatibilitas antar komponen untuk performa maksimal.",
      "Melakukan instalasi dan konfigurasi sistem operasi (Windows) serta perangkat lunak esensial sesuai kebutuhan pengguna atau standar operasional.",
      "Menganalisis dan menangani kendala teknis pada komponen PC selama proses perakitan dan pengujian awal.",
      "Bertanggung jawab penuh dalam melakukan pengujian stabilitas sistem (stress test) dan pengecekan akhir untuk memastikan unit PC berfungsi optimal dan siap digunakan (user-ready) sebelum dikirim ke pelanggan.",
      "Mencatat spesifikasi hasil pengujian unit untuk memastikan standar kualitas perusahaan terpenuhi.",
    ],
  },
];

export const education = [
  {
    date: "September 2021 – Desember 2025",
    title: "S1 Teknologi Informasi",
    org: "Universitas Bina Sarana Informatika · IPK 3.83/4.0",
  },
];

export const certifications = [
  {
    title: "Coding Camp Front End and Back End 2025",
    org: "Dicoding Indonesia dan DBS Foundation",
    year: "2025",
    link: "https://drive.google.com/file/d/15Tkmx98KdQcuaR_v0Bjuql_Tymjgnz3S/view",
  },
  {
    title: "Sertifikasi BNSP Analis Program",
    org: "Lembaga Sertifikasi Profesi Teknologi Digital",
    year: "2024",
    link: "https://drive.google.com/file/d/1HPhz9RhHWDFhix0ExjvF43ERYZ8Pv463/view",
  },
  {
    title: "Sertifikasi BNSP Junior Web Developer",
    org: "Lembaga Sertifikasi Profesi Teknologi Digital",
    year: "2024",
    link: "https://drive.google.com/file/d/1qtF2HN8WO5ItG_TK8xrdhA8qB13yl0YP/view",
  },
  {
    title: "Pelatihan Junior Web Developer",
    org: "BPSDMP KOMINFO Jakarta",
    year: "2024",
    link: "https://drive.google.com/file/d/1IMe8fYU5RzfQFbbB4-aNMO8oJwY7_Bwc/view",
  },
  {
    title: "IT Bootcamp Software Development",
    org: "Universitas Bina Sarana Informatika",
    year: "2023",
    link: "https://drive.google.com/file/d/1xr_g1fgXQ0uuQwGjU_eeMDZ_3iUx6Q4s/view",
  },
  {
    title: "Pelatihan Junior Network Administrator",
    org: "BPPTIK KOMINFO",
    year: "2021",
    link: "https://drive.google.com/file/d/1UQ9gNPUsHHBLNPKAA7wINU_ohzY644qe/view",
  },
];

export const socials = [
  { label: "GitHub", href: "https://github.com/minzdev", key: "github", handle: "@minzdev" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/suparman0921/", key: "linkedin", handle: "/in/suparman0921" },
  { label: "Email", href: "mailto:suparman0921@gmail.com", key: "mail", handle: "suparman0921@gmail.com" },
];
