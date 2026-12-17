# Rencana proyek Kazoku

**Edisi 1 · 16 Desember 2026 · Rencana implementasi**

Tujuan rilis pertama adalah membawa pemain dari [landing page Kazoku](../draf/kazoku-website/index.html) sampai berhasil masuk ke satu server Java Edition dengan satu modpack NeoForge. Staf harus bisa memperbarui rilis, mengelola anggota, dan memulihkan layanan lewat ZokuPanel atau CLI ZokuService.

**Mulai di sini.** Kerjakan F0 pada [tahap kerja](02-TAHAP-KERJA.md). Demonstrasi pertama adalah staf menerbitkan metadata rilis percobaan melalui CLI, lalu website menampilkan status itu dari API. Setelah alur ini terbukti, sambungkan akun, launcher, dan server. Untuk menilai kapan siap dipublikasikan, gunakan [daftar rilis](11-DEPLOYMENT.md).

## Tiga bagian produk

| Bagian | Pilihan utama | Hasil yang diterima pengguna |
|---|---|---|
| [Kazoku Website dan ZokuPanel](03-WEBSITE-PANEL.md) | HTML, CSS, TypeScript untuk website. Svelte 5 dan TypeScript untuk panel | Informasi dan unduhan bagi pemain. Panel administrasi khusus staf |
| [ZokuLauncher](04-ZOKULAUNCHER.md) | Rust, Blaze, Tauri 2, Svelte 5 dan TypeScript | Login ZokuAccount, instalasi, perbaikan, profil, dan peluncuran game |
| [ZokuService](05-ZOKUSERVICE.md) | Go, PostgreSQL, REST dan CLI Windows/Linux | Satu tempat untuk mengatur anggota, izin, whitelist, rilis, dan integrasi |

**Bun** mengelola dependensi dan menjalankan skrip pengembangan serta build untuk website, panel, dan UI launcher. Ketiganya berbagi satu `bun.lock` di root proyek. [Panduan setup Bun](02-TAHAP-KERJA.md#menyiapkan-bun)

**Blaze** menjadi pilihan utama untuk memeriksa dan membangun ulang kode Rust ZokuLauncher selama debugging. Pada F0.4, ukur waktu setelah perubahan kode dan periksa dukungan debugger serta pengemasan Tauri per OS. [Alur Rust dengan Blaze](04-ZOKULAUNCHER.md#build-dan-debugging-rust-dengan-blaze)

Semua data bisnis melewati **API ZokuService**. Website, panel, launcher, CLI jarak jauh dan integrasi server menggunakan izin masing-masing. ZokuService memiliki basis data aplikasi. Berkas besar dikirim dari penyimpanan melalui alamat yang diberikan layanan.

## Peta dokumen

| Urutan | Dokumen | Isi |
|---|---|---|
| 01 | [Arsitektur dan pilihan teknologi](01-ARSITEKTUR.md) | Bahasa, batas sistem, struktur kode, dan dependensi |
| 02 | [Tahap kerja dan persiapan lokal](02-TAHAP-KERJA.md) | Urutan pembuatan, tugas awal, dan syarat pindah tahap |
| 03 | [Kazoku Website dan ZokuPanel](03-WEBSITE-PANEL.md) | Frontend publik, login, dan pekerjaan staf |
| 04 | [ZokuLauncher](04-ZOKULAUNCHER.md) | Desktop Rust, akun, instalasi, profil, dan pembaruan |
| 04A | [Referensi Modrinth untuk ZokuLauncher](04A-REFERENSI-MODRINTH.md) | [Prototipe interaktif](prototipe-launcher/index.html), alur bermain, unduhan, dan pemulihan profil |
| 05 | [ZokuService](05-ZOKUSERVICE.md) | Backend Go, proses latar, CLI, Discord, dan kendali sistem |
| 06 | [Kontrak API](06-KONTRAK-API.md) | Endpoint, contoh payload, kesalahan, dan kompatibilitas |
| 07 | [Data dan hak akses](07-DATA-AKSES.md) | ZokuAccount, struktur PostgreSQL, izin, dan Support |
| 08 | [Server Minecraft dan modpack](08-SERVER-MODPACK.md) | Integrasi NeoForge, whitelist, manifest, dan pergantian versi |
| 09 | [Alur lintas komponen](09-ALUR-INTEGRASI.md) | Diagram urutan dari tindakan pengguna sampai hasil di server |
| 10 | [Rencana pengujian](10-PENGUJIAN.md) | Skenario penerimaan, kegagalan, dan bukti kelulusan |
| 11 | [Deployment dan publikasi](11-DEPLOYMENT.md) | Infrastruktur, CI/CD, staging, dan langkah rilis publik |
| 12 | [Operasi dan pemulihan](12-OPERASI.md) | Pemantauan, cadangan, pemulihan, dan penanganan insiden |

## Titik awal dan batas keputusan

- **Sudah ada** — halaman HTML/CSS dan aset lokal, popover Log in/Sign up berisi informasi, status menunggu installer, [mockup website](../docs/assets/kazoku-website-mockup.png) dan [mockup desktop](../docs/assets/zoku-launcher-mockup.png). Semua endpoint, perintah baru, diagram produksi dan tahapan di folder ini masih berupa rancangan.
- **Sudah disepakati** — Java Edition, NeoForge mengikuti modpack, ZokuAccount wajib untuk launcher, panel khusus staf, mod inti terkunci, profil kustom Support bisa menambah mod apa pun. Saat server menolak profil kustom, arahkan pemain ke profil resmi. Modrinth App menjadi referensi desain dan alur ZokuLauncher. Logto menyediakan identitas ZokuAccount. [Keputusan D-001 sampai D-013](../docs/DECISIONS.md)
- **Pilihan teknis rencana ini** — satu repositori, satu backend Go modular, satu basis data bisnis, layanan identitas Logto, desktop Windows dan Linux x86-64 sebagai target awal. Gunakan hasil uji perangkat dan daftar mod untuk mengunci versi. [Dasar pemilihan](01-ARSITEKTUR.md)
- **Ditunda** — alur pembayaran, perpanjangan dan penyedia transaksi. Paket Lifetime USD 20 dan bulanan USD 2 tetap tercatat sebagai rancangan produk. [Brief awal](../docs/PRODUCT-BRIEF.md)

## Keputusan yang memengaruhi publikasi

| Hal | Perlakuan dalam rencana | Yang perlu dituntaskan |
|---|---|---|
| D-006 dan O-001, akses pemain tanpa lisensi | Permintaan awal ini berbenturan dengan ketentuan akses server Minecraft. Rancangan rilis publik menggunakan verifikasi resmi dan whitelist UUID. Profil lokal offline dipisahkan dari akses server. | Pemilik produk memutuskan revisi D-006 atau mendokumentasikan izin yang berlaku. Selama konflik masih terbuka, status D-006 tetap **belum terpenuhi**. [Pedoman server](https://www.minecraft.net/en-us/usage-guidelines) |
| D-009 dan D-010, hak Support | Pengelolaan hak dan profil kustom bisa diuji dengan akun uji. Donasi dengan manfaat eksklusif serta keuntungan kompetitif mempunyai batasan. | Tunda monetisasi. Tinjau ketentuan sebelum mengaktifkan manfaat terkait transaksi. Akses server dan mod wajib tersedia terlepas dari Support. [Pedoman Minecraft](https://www.minecraft.net/en-us/usage-guidelines) |
| O-002 dan O-003, akun | Usulan awal menggunakan email terverifikasi, pemulihan oleh Logto dan satu identitas Minecraft aktif per instalasi. | Tuntaskan kebijakan penautan, perubahan identitas dan pemulihan sebelum membuka pendaftaran. [Data dan akses](07-DATA-AKSES.md) |
| O-005 sampai O-008, platform dan integrasi | Uji satu kombinasi permainan dan loader, kendali sistem terbatas, notifikasi Discord. | Kunci daftar mod, versi, cakupan OS yang lulus, domain, akses API Minecraft dan operator rilis. [Tahap F0](02-TAHAP-KERJA.md) |

## Status kerja

Centang setelah bukti tersedia. Catat tautan ke tugas, nomor rilis dan penanggung jawab di samping tahapnya.

- [ ] F0 — keputusan produk dan percobaan teknis utama terdokumentasi.
- [ ] F1 — API, data, CLI, dan website membaca rilis percobaan yang sama.
- [ ] F2 — ZokuAccount, izin staf dan pengelolaan member berjalan.
- [ ] F3 — satu pemain berhasil masuk dengan profil resmi dari perangkat bersih.
- [ ] F4 — staf mengelola versi, whitelist, notifikasi dan profil Support sesuai cakupan.
- [ ] F5 — kandidat rilis lulus pengujian, pemulihan dan uji pembaruan di staging.
- [ ] F6 — publikasi selesai dan pemain dari luar jaringan berhasil bergabung.
- [ ] F7 — operasi rutin diserahkan dan bukti pemulihan tersimpan.

## Hubungan dengan draf awal

Gunakan [kebutuhan](../docs/REQUIREMENTS.md) dan [keputusan](../docs/DECISIONS.md) untuk membaca maksud produk. [Gambaran sistem](../docs/SYSTEM-OVERVIEW.md), [workflow](../docs/WORKFLOWS.md), [flowchart](../docs/FLOWCHART.md) dan [roadmap awal](../docs/ROADMAP.md) mencatat arah sebelumnya. Folder ini menerjemahkannya menjadi pekerjaan teknis. Saat ada keputusan baru, perbarui log keputusan, dokumen pemilik detail, dan skenario penerimaan yang terkait.
