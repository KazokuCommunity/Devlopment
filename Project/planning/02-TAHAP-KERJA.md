# 02 · Tahap kerja dan persiapan lokal

[Kembali ke MAIN](MAIN.md)

**Urutan kerja ini mengikuti hasil yang bisa didemonstrasikan.** Selesaikan satu alur pengguna beserta kondisi gagalnya pada setiap tahap. F0 sampai F3 menghasilkan MVP internal. F4 sampai F6 membawa versi tersebut ke publik. F7 menetapkan operasi rutin.

## F0 · Persiapan dan percobaan teknis

| Tugas | Cara mengerjakan | Keluaran |
|---|---|---|
| F0.1 • Inventaris | Cocokkan [keputusan](../docs/DECISIONS.md) dengan [MAIN](MAIN.md), pilih pengelola rilis dan operator cadangan, catat domain, anggaran dan platform pemain | Daftar tanggung jawab serta status D-006 dan Support |
| F0.2 • Kandidat game | Mulai percobaan dengan Minecraft Java 1.21.1, NeoForge untuk 1.21.1 dan Java 21 x64. Inventaris mod inti, sisi klien/server, dependensi dan hak distribusi | Matriks versi yang benar-benar bisa menjalankan dunia uji. Nomor build NeoForge mengikuti mod yang tersedia. [Prasyarat NeoForge 1.21.1](https://docs.neoforged.net/docs/1.21.1/gettingstarted/) |
| F0.3 • Identitas resmi | Daftarkan aplikasi desktop Microsoft milik Kazoku. Periksa proses akses API game dan buktikan satu akun berhak bisa memperoleh profil Java. Sembari menunggu, gunakan respons simulasi lokal | Bukti akses aplikasi sendiri atau status pengajuan. [Bantuan Minecraft Java](https://help.minecraft.net/hc/en-us/articles/16254801392141-New-Java-Edition-Game-Service-API-Review-or-Application-Process) |
| F0.4 • Desktop | Kemas satu layar Tauri pada Windows x64 dan Linux x64. Periksa WebView, direktori data dan akses penyimpanan rahasia. Bandingkan build dan debugging Blaze dengan Cargo | Catat versi OS, perangkat, waktu build pertama dan ulang, memori puncak, breakpoint dan hasil pengemasan. [Matriks Blaze](10-PENGUJIAN.md#validasi-blaze-per-platform) |
| F0.5 • Kelayakan server | Pada dunia percobaan, lakukan satu penambahan dan pencabutan whitelist berdasarkan UUID. Periksa perubahan sesudah restart | Bukti adapter dapat membaca kembali keadaan aktual dan menangani identitas yang sama |
| F0.6 • Kontrak | Buat skema awal unduhan publik, sesi dan kesalahan, sertakan contoh rilis kosong dan tersedia | Frontend, CLI dan backend menyetujui contoh respons yang sama. [Kontrak](06-KONTRAK-API.md) |

### Menyiapkan lingkungan pengembangan

1. Siapkan Git, Go yang masih didukung, Rust stable melalui rustup, Bun untuk frontend, JDK sesuai matriks, Docker Compose dan dependensi native Tauri. Pada Windows gunakan MSVC Build Tools dan WebView2. Di Linux sediakan WebKitGTK serta paket build sesuai distro. [Daftar dependensi](https://v2.tauri.app/start/prerequisites/)
2. Buat struktur bertahap sesuai [arsitektur](01-ARSITEKTUR.md). Simpan contoh nama variabel tanpa nilai rahasia di `ops/.env.example`. Pisahkan konfigurasi lokal, staging dan produksi.
3. Di `ops/compose.dev.yaml` definisikan PostgreSQL dengan dua database dan pengguna terpisah, Logto pengembangan, Mailpit untuk email, dan penyimpanan S3 lokal untuk berkas uji. Inisialisasi skema Logto sesuai versi image yang dikunci. Gunakan akun dan dunia uji. Arahkan webhook Discord ke penerima simulasi.
4. Jalankan migrasi Kazoku, siapkan instans Logto, empat aplikasi OIDC dan API resource, buat satu pemain biasa dan satu pengelola lokal, jalankan API dan pekerja. Sediakan data awal lewat perintah pengembangan yang menolak lingkungan produksi.
5. Sajikan website di port `5173`, panel di `5174`, API lokal di `8080`, dan identitas di `8180`. Gunakan proxy pengembangan untuk `/auth` dan `/api` agar cookie sesuai asal aplikasi. Untuk uji sesi penuh gunakan HTTPS lokal dengan nama host berbeda.
6. Buka lingkungan staging sedini F3. Pisahkan domain login, bucket, sertifikat adapter, konfigurasi email dan world save. Gunakan versi dependensi sama dengan target produksi.

### Menyiapkan Bun

1. Pasang Bun stabil, periksa dengan `bun --version`, lalu simpan nomor versi lengkap di `.bun-version` pada root proyek agar laptop pengembang dan runner CI menggunakan versi yang sama. [Instalasi Bun](https://bun.com/docs/installation)
2. Ketika membuat aplikasi pertama, buat `package.json` privat di root. Tambahkan setiap aplikasi ke `workspaces` saat direktorinya siap. Masing-masing memiliki `package.json` dengan `name` unik dan skrip lokal. Susunan ketika seluruh UI tersedia mengikuti contoh di bawah.
3. Jalankan `bun install` sekali dari root untuk seluruh workspace. Simpan `bun.lock` bersama manifest dalam Git. Tambahkan dependensi dari direktori aplikasi pemakainya dengan `bun add` atau `bun add -d` untuk alat pengembangan.
4. Definisikan skrip `dev` dan `build` di setiap aplikasi dengan `bunx --bun vite` dan `bunx --bun vite build`. Daftarkan Vite sebagai dependensi pengembangan lokal. Untuk menjalankan satu aplikasi dari root, gunakan misalnya `bun run --filter kazoku-website dev`. [Vite dengan Bun](https://bun.com/docs/guides/ecosystem/vite) · [Workspaces](https://bun.com/docs/pm/workspaces)

```json
{
  "name": "kazoku",
  "private": true,
  "workspaces": ["kazoku-website", "zoku-panel", "zoku-launcher", "packages/*"]
}
```

### Menyiapkan Blaze

1. Pilih rilis stabil Blaze dari Indexable. Pastikan target mesin tercantum di `SHA256SUMS` rilis itu. Untuk Linux x86-64, siapkan glibc 2.34 atau lebih baru dan kompiler C. Untuk Windows x64, siapkan MSVC dan catat status dukungan eksperimental. [Instalasi resmi](https://ix.dev/blaze/install) · [Daftar rilis](https://github.com/indexable-inc/blaze/releases)
2. Pasang versi yang dipilih dan periksa `blaze --version`. Catat versi tersebut di konfigurasi build proyek untuk digunakan kembali di CI. Blaze membawa versi Rust sendiri. `rust-toolchain.toml` mengunci Rust untuk jalur Cargo.
3. Setelah proyek Tauri memiliki `zoku-launcher/src-tauri/Cargo.toml`, jalankan `blaze check` dan `blaze build` dari direktori tersebut. Lanjutkan ke [alur debugging launcher](04-ZOKULAUNCHER.md#build-dan-debugging-rust-dengan-blaze).

## Urutan implementasi

| Tahap | Bergantung pada | Tugas dalam urutan pengerjaan | Demonstrasi sebelum lanjut |
|---|---|---|---|
| F1 • Rilis percobaan | F0.6 dan toolchain | Migrasi akun, rilis dan audit → health check → login CLI pengelola via Logto → daftar artefak uji → baca metadata publik → hubungkan bagian unduhan website | CLI menerbitkan artefak uji lokal. Halaman berganti dari kosong menjadi tersedia dan kembali kosong setelah ditarik. Staging membedakan artefak uji dari installer publik |
| F2 • Identitas dan staf | F1 | Lengkapi login, daftar, reset, logout → sesi per host → izin dan MFA → member → riwayat audit → tampilan panel | Pemain dapat mendaftar. Aksesnya ke operasi staf ditolak. Admin memperbarui member dan melihat audit yang sama lewat CLI |
| F3 • Pemain pertama | F0.2–F0.5, F2 | [Beranda dan unduhan](04A-REFERENSI-MODRINTH.md) → manifest bertanda tangan → instalasi dan perbaikan → akun Microsoft → whitelist terkonfirmasi → profil resmi → masuk → perbarui ke rilis kedua | Akun resmi dari instalasi bersih berhasil bermain, pembaruan terputus bisa dilanjutkan, pencabutan akses efektif. [Launcher](04-ZOKULAUNCHER.md) dan [server](08-SERVER-MODPACK.md) |
| F4 • Operasi lengkap | F3 | Panel publikasi → sinkronisasi whitelist dan status → rollback → notifikasi Discord → uji hak Support, mod tambahan dan [pemulihan profil](04A-REFERENSI-MODRINTH.md#profil-kustom-dan-pemulihan) | Staf menyelesaikan alur melalui panel atau CLI. Gangguan Discord dapat dipulihkan. Penguji dengan mod bermasalah bisa kembali ke profil resmi tanpa kehilangan tambahannya |
| F5 • Kandidat | F4 | Build bertanda tangan di CI → staging → uji lintas OS, beban dan migrasi → latihan pemulihan dunia dan database | Bukti skenario wajib lengkap, pemilik produk mencatat cakupan publik dan pengecualian. [Pengujian](10-PENGUJIAN.md) |
| F6 • Publik | F5 dan keputusan publikasi | Siapkan infrastruktur → migrasi → layanan → server → installer dan kanal → website → uji dari luar | Pemain mengunduh dari situs publik dan masuk ke server. Staf bisa mencabut akses dan memperoleh konfirmasi. [Runbook rilis](11-DEPLOYMENT.md) |
| F7 • Operasi | F6 | Amati insiden, dampingi staf, jadwalkan cadangan, tinjau hasil dan usulkan pembaruan | Operator kedua dapat memulihkan layanan memakai [prosedur operasi](12-OPERASI.md) |

## Paket pekerjaan pertama yang bisa langsung dibagi

Gunakan urutan berikut setelah kontrak F0.6 disepakati. Sasaran pertamanya adalah rilis lokal yang mengalir dari CLI ke website. Sediakan dua keadaan uji, yaitu katalog kosong dan satu artefak contoh yang diberi label data percobaan.

| Tugas F1 | Pemilik | Hasil yang dapat diperiksa |
|---|---|---|
| 01 | API dan data | Definisikan skema installer, kanal, artefak dan kesalahan. Siapkan migrasi dari database kosong serta daftar kanal lokal |
| 02 | Backend | Jalankan API dengan koneksi DB terbatas. Buka daftar publik kosong, pasang validasi identitas staf dan buat admin lokal pertama |
| 03 | Frontend | Hubungkan bagian unduhan ke contoh respons, tunjukkan kondisi memuat, gagal, kosong dan tersedia dengan navigasi keyboard |
| 04 | Distribusi | Hasilkan satu paket Tauri percobaan dari F0.4. Pakai kunci khusus pengembangan untuk memeriksa alur tanda tangan dan integritas berkas |
| 05 | CLI dan pekerja | Login, buat draf, unggah, validasi, dan promosikan hanya dalam lingkungan lokal. Cek hasil pada audit |
| 06 | Integrasi | Ganti data simulasi dengan API lokal. Unduh artefak dari website dan cocokkan hash. Tarik rilis, segarkan halaman dan pastikan tautan lama ditolak |

Setelah kerangka aplikasinya dibuat, sediakan perintah pengembangan berikut sebagai antarmuka kerja tim. Jalankan tiap proses jangka panjang di terminal tersendiri. Semua contoh ini adalah target F1, sehingga folder dan skripnya perlu dibuat terlebih dahulu.

| Dari direktori | Perintah yang direncanakan | Tujuan |
|---|---|---|
| Root proyek | `docker compose -f ops/compose.dev.yaml up -d` | Menjalankan dependensi lokal |
| `zoku-service/` | `go run ./cmd/migrator up` | Menyiapkan tabel aplikasi |
| `zoku-service/` | `go run ./cmd/zokuservice serve` | Menyajikan API |
| `zoku-service/` | `go run ./cmd/zokuservice worker` | Menjalankan pemeriksaan rilis dan pekerjaan tertunda |
| Root proyek | `bun install` | Memasang dependensi frontend sesuai workspace yang sudah dibuat |
| `kazoku-website/` | `bun run dev` | Membuka website dengan proxy ke API lokal |
| `zoku-service/` | `go run ./cmd/zoku auth login` | Memulai sesi staf uji |

## Cara mengelola satu perubahan

Misalnya staf ingin menambahkan alasan pencabutan whitelist. Mulai dari kontrak dan contoh permintaan, tambahkan migrasi kompatibel, aturan izin, perubahan audit, lalu integrasikan CLI dan form panel. Periksa konflik dua staf, konsumsi revisi oleh server serta pembacaan klien lama. Sertakan bukti, cara mengembalikan versi dan dampak kepada pemain dalam pull request.

Setelah F0.6, pekerjaan UI bisa memakai contoh respons saat tim Go membuat handler. Sambil menunggu akses API game, pekerjaan instalasi berkas dapat berjalan dengan aset uji. Hanya hasil nyata yang dihitung sebagai bukti login dan bermain. Durasi setiap tahap ditaksir setelah percobaan F0, berdasarkan orang yang tersedia, waktu persetujuan dan ukuran modpack.

---

Sebelumnya — [Arsitektur dan pilihan teknologi](01-ARSITEKTUR.md)  
Selanjutnya — [Kazoku Website dan ZokuPanel](03-WEBSITE-PANEL.md)
