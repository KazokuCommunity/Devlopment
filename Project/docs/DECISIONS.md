# Decision log

Gunakan dokumen ini untuk membedakan keputusan produk yang sudah disampaikan dari rekomendasi dan pertanyaan terbuka.

## Keputusan yang disepakati

| ID | Keputusan | Dampak |
|---|---|---|
| D-001 | Proyek terdiri dari Kazoku Website & ZokuPanel, ZokuLauncher, dan ZokuService. | Dokumen produk dan roadmap dibagi mengikuti tiga area tersebut. |
| D-002 | Website, Panel, dan Launcher berkomunikasi melalui API ZokuService; client tidak mengakses database langsung. | API ZokuService menjadi batas integrasi dan sumber data utama. |
| D-003 | Target game adalah Minecraft Java Edition. | Bedrock tidak masuk cakupan saat ini. |
| D-004 | Mod loader adalah NeoForge; versi loader mengikuti rilis modpack. | Setiap rilis harus menentukan versi Minecraft dan NeoForge yang cocok. |
| D-005 | Pengguna wajib memiliki ZokuAccount sebelum memakai fitur utama Launcher. Identitas Minecraft dikonfigurasi di pengaturan dan dapat berupa akun Microsoft atau offline. | Identitas ZokuAccount dan Minecraft perlu dimodelkan terpisah. |
| D-006 | Server harus mendukung pemain akun offline/crack. | Dibutuhkan keputusan autentikasi di sisi server; login Launcher saja tidak membuktikan identitas saat koneksi masuk. |
| D-007 | ZokuPanel hanya untuk staf. | Tidak ada panel self-service untuk member pada lingkup saat ini. |
| D-008 | Staf mengelola member, modpack, dan layanan melalui Panel/Service. | Hak akses staf dan cakupan administrasi perlu ditentukan. |
| D-009 | Support dapat menambahkan mod apa pun, tetapi tidak dapat menghapus mod bawaan modpack resmi. Profil kustom boleh dicoba untuk masuk server dan kompatibilitasnya menjadi tanggung jawab pengguna. | Pisahkan profil resmi dan kustom; sediakan saran kembali ke profil resmi jika ditolak server. |
| D-010 | Ada hak Support Lifetime USD 20 dan bulanan USD 2 per periode bulanan. Hak diperoleh melalui konfirmasi admin. | ZokuService menyimpan jenis hak dan masa aktif; detail pembayaran ditunda. |
| D-011 | ZokuService CLI ditujukan untuk Windows dan Linux. Kandidat bahasa yang disebutkan adalah C++, Rust, Go, dan Java; bahasa belum dipilih. | Pilihan teknologi masih terbuka. |
| D-012 | Gunakan [Modrinth App](https://modrinth.com/app) sebagai referensi ZokuLauncher. | [Usulan antarmuka dan alur bermain](../planning/04A-REFERENSI-MODRINTH.md) mengikuti batas API ZokuService, ZokuAccount dan profil pada D-002, D-005 dan D-009. |
| D-013 | Gunakan Logto sebagai penyedia identitas ZokuAccount dalam rencana implementasi. | Perbarui integrasi OIDC, konfigurasi lokal, deployment dan pemulihan. Hak bisnis tetap dikelola ZokuService. |

## Rekomendasi kerja

Rekomendasi berikut bukan keputusan pengguna:

- Gunakan API sebagai satu-satunya jalur untuk membaca/mengubah data layanan dari client.
- Gunakan profil resmi yang terkelola dan profil kustom terpisah.
- Simpan hak Support pada ZokuAccount, bukan hanya pada nama Minecraft atau client lokal.
- Catat perubahan staf yang memengaruhi akun, whitelist, rilis, atau hak Support.
- Pertahankan profil resmi dan arahkan pemain ke profil itu ketika profil kustom gagal.
- Untuk aplikasi desktop Microsoft, gunakan alur sign-in resmi; jangan meminta atau menyimpan kata sandi Microsoft.

## Pertanyaan terbuka

| ID | Pertanyaan | Dampak |
|---|---|---|
| O-001 | Bagaimana server memverifikasi bahwa pemain offline yang masuk benar-benar pemilik ZokuAccount terkait? | Keamanan identitas, whitelist, progres, dan moderasi. Perlu dijawab sebelum mengandalkan akun offline pada server publik. |
| O-002 | Bagaimana pengguna mendaftar, login, memulihkan akun, dan menautkan identitas Minecraft? | Desain autentikasi ZokuAccount dan alur Launcher. |
| O-003 | Apakah satu ZokuAccount dapat memiliki lebih dari satu identitas Minecraft? | Model akun dan pengalaman penggantian identitas. |
| O-004 | Paket bulanan diperpanjang otomatis atau setelah konfirmasi admin? Apa perilaku saat masa aktif berakhir? | Status hak Support dan lifecycle profil kustom. Detail pembayaran saat ini ditunda. |
| O-005 | Sistem operasi apa saja yang didukung ZokuLauncher? | Bahasa/framework, distribusi, installer, dan pengujian platform. |
| O-006 | Apa arti "System Control" dan perintah sistem apa yang boleh dikelola ZokuService? | Batas izin, API, keamanan, dan pengalaman operator. |
| O-007 | Apa versi Minecraft/NeoForge pertama, modpack pertama, dan Java runtime yang diperlukan? | Target rilis dan isi manifest awal. |
| O-008 | Integrasi Discord digunakan untuk apa: notifikasi, verifikasi akun, role, whitelist, atau fungsi lain? | Cakupan API dan izin bot. |

## Riwayat

- 2026-12-16 — Baseline awal dibuat dari draft proyek dan jawaban pemilik proyek.
- 2026-12-16 — Modrinth App dipilih sebagai referensi launcher pada D-012.
- 2026-12-17 — Logto dipilih sebagai penyedia identitas ZokuAccount pada D-013.
