# 11 · Deployment dan publikasi

[Kembali ke MAIN](MAIN.md)

**Keluaran produksi** berupa situs publik ber-HTTPS, panel staf, API dan CLI, sistem akun, installer bertanda tangan, satu modpack stabil, serta server yang menerima pemain sesuai kebijakan akses. Ini adalah panduan pelaksanaan. Host, rute dan artefak di bawah masih perlu disediakan.

## Topologi produksi awal

```mermaid
flowchart TB
    Users[Browser, launcher dan CLI] -->|HTTPS| C[Caddy]
    subgraph A["Host aplikasi Linux"]
        C --> Web[Website dan panel statis]
        C --> API[ZokuService API]
        C --> IdP[Logto]
        Worker[Pekerja ZokuService]
    end
    API --> AppDB[(PostgreSQL kazoku)]
    Worker --> AppDB
    IdP --> IdDB[(PostgreSQL logto)]
    IdP --> SMTP[Email transaksional]
    API --> S3[Bucket rilis privat]
    Users -->|URL sementara| S3
    Worker --> S3
    Worker --> Discord[Webhook Discord]
    subgraph B["Host game Linux"]
        MC[Server NeoForge dan adapter]
        World[(Dunia dan konfigurasi)]
        MC --> World
    end
    Game[Minecraft Java] -->|TCP game| MC
    MC -->|HTTPS privat dan mTLS| API
    World --> Backup[Cadangan terenkripsi di lokasi terpisah]
```

Gunakan layanan PostgreSQL terkelola dengan koneksi privat dan kemampuan pemulihan titik waktu. Satu klaster boleh memuat dua database berizin terpisah. Kelola Caddy, API, worker dan Logto dengan Compose pada host aplikasi. Logto berjalan sebagai layanan mandiri dari image resmi yang versinya dikunci. Bun tetap dipakai untuk workspace frontend Kazoku. Kelola proses game dengan unit systemd pada host game. Siapkan sumber daya berdasarkan pengukuran Java, jumlah pemain sasaran, ukuran dunia, ruang untuk dua versi berkas dan cadangan. [Compose produksi](https://docs.docker.com/compose/how-tos/production/) · [Pemulihan PostgreSQL](https://www.postgresql.org/docs/17/continuous-archiving.html)

### Pemetaan jaringan

Ganti semua nama `.example` dengan domain milik Kazoku sebelum membuat sertifikat. Buat padanan staging dengan instans Logto, issuer, kredensial, data, bucket dan dunia sendiri.

| Tujuan | Layanan | Ketentuan |
|---|---|---|
| `kazoku.example` | Berkas statis, `/downloads`, `/auth/*`, API publik dan data diri | Proxy hanya rute web yang dibutuhkan. Callback login sama persis dengan registrasi OIDC |
| `panel.kazoku.example` | Login staf, pemeriksaan sesi, UI dan API staf | Kecualikan jalur login dan callback dari pemeriksaan awal untuk menghindari loop |
| `api.kazoku.example` | API v1 untuk desktop/CLI dan `/updates/*` | Publikasikan hanya rute klien. Lindungi operasi administrasi dengan identitas staf |
| `id.kazoku.example` | Login, pendaftaran dan pemulihan Logto | Arahkan ke core Logto dengan `ENDPOINT` publik dan header proxy HTTPS yang benar. [Deployment Logto](https://docs.logto.io/logto-oss/deployment-and-configuration) |
| `id-admin.kazoku.example` | Konsol admin Logto | Batasi ke jaringan operasi, gunakan `ADMIN_ENDPOINT` yang cocok dan jangan publikasikan port admin langsung. [Konfigurasi Logto](https://docs.logto.io/concepts/core-service/configuration) |
| `play.kazoku.example` | Host game, contoh port TCP 25565 | Arahkan langsung ke game. Gunakan verifikasi resmi untuk cakupan publik di [MAIN](MAIN.md) |
| Jaringan privat | PostgreSQL, metrik, operasi host dan `/api/v1/internal/*` | Akses adapter memakai mTLS, ID sertifikat harus sesuai dengan server sasaran |

Pada host aplikasi, sediakan port web 80/443 untuk Caddy, simpan data sertifikat di volume persisten dan verifikasi pembaruan otomatis. Pakai TLS juga untuk sambungan privat yang membawa kredensial. Publikasikan status pemeliharaan dan kanal bantuan yang tetap dapat diakses ketika API gagal. [Caddy HTTPS](https://caddyserver.com/docs/automatic-https)

## Persiapan pertama

1. **Tetapkan pemilik.** Pemilik produk menyelesaikan keputusan akses dan naskah publik. Operator mencatat domain, akses pemulihan dan batas kapasitas. Pengelola rilis mencatat versi, hash dan artefak sebelumnya. Satu orang boleh memegang beberapa peran pada fase awal.
2. **Siapkan mesin.** Gunakan akun OS khusus proses, akses administrasi terbatas, sinkronisasi waktu, ruang data persisten dan kebijakan restart. Catat jalur konfigurasi, lokasi data dunia dan lokasi backup di inventaris operasi privat.
3. **Siapkan rahasia.** Sediakan kredensial DB dan migrator terpisah, OIDC web/panel, SMTP, objek rilis, URL webhook dan sertifikat adapter. Kelola kunci privat penandatanganan hanya pada pekerjaan rilis terlindungi. Sediakan salinan pemulihan terenkripsi terpisah untuk material kritis.
4. **Siapkan penyimpanan.** Pisahkan area unggah draf, artefak stabil dan backup. Gunakan versi objek, kebijakan retensi dan larangan penimpaan rilis aktif. Lampirkan hash dan informasi sumber. Sediakan akses browser untuk unduhan yang dikendalikan ZokuService.
5. **Bangun lingkungan staging lebih dahulu.** Konfigurasikan DNS dan TLS, siapkan database Logto dengan langkah inisialisasi atau perubahan skema yang sesuai versi image, mulai Logto, daftarkan aplikasi web, panel, desktop, CLI serta API resource, tes email pemulihan, jalankan migrasi aplikasi, hidupkan API dan pekerja. Bootstrap staf pertama. Ulangi dari konfigurasi berversi untuk produksi. [Deployment Logto](https://docs.logto.io/logto-oss/deployment-and-configuration)
6. **Pasang game.** Ambil server dan loader dari sumber yang diizinkan, pastikan EULA ditinjau pengelola, pasang mod sesuai sisi, muat adapter, aktifkan verifikasi sesi dan whitelist, lalu periksa revisi dan heartbeat. [Rincian server](08-SERVER-MODPACK.md)
7. **Siapkan pengamatan.** Hubungkan log, metrik privat, alarm eksternal, cadangan database dan dunia serta penerima laporan. Lakukan pemulihan ke target terpisah sebelum menyentuh dunia aktif. [Operasi](12-OPERASI.md)

### Konfigurasi yang harus dipetakan

| Pemilik | Contoh nama konfigurasi | Sumber |
|---|---|---|
| Website dan panel | `PUBLIC_ORIGIN`, `API_BASE_PATH` | Nilai publik untuk build atau konfigurasi runtime |
| API Go | `DATABASE_URL`, `OIDC_ISSUER`, `OIDC_AUDIENCE`, `WEB_CLIENT_SECRET`, `PANEL_CLIENT_SECRET`, `SESSION_KEY` | Pengelola rahasia host dan konfigurasi per lingkungan |
| Worker | `DATABASE_URL`, `RELEASE_BUCKET`, `DISCORD_WEBHOOK_URL` | Identitas mesin dengan hak minimum dan rahasia lingkungan |
| Logto | `DB_URL`, `ENDPOINT`, `ADMIN_ENDPOINT`, `TRUST_PROXY_HEADER` | Basis data identitas dan alamat publik sesuai lingkungan. Kunci dan rahasia tambahan mengikuti konfigurasi Logto yang dipakai. [Konfigurasi resmi](https://docs.logto.io/concepts/core-service/configuration) |
| Launcher | `API_ORIGIN`, ID publik OIDC dan Microsoft, kunci publik updater dan manifest | Dipasang saat build. Pastikan seluruh nilai layak terlihat oleh pengguna |
| Adapter | `SERVER_ID`, `INTERNAL_API_ORIGIN`, lokasi sertifikat dan kunci privat | Konfigurasi host game yang hanya dapat dibaca proses terkait |

## CI/CD yang perlu dibuat

Untuk job yang membangun frontend, pasang Bun dengan `oven-sh/setup-bun` dan arahkan `bun-version-file` ke `Project/.bun-version` relatif terhadap root Git. Jalankan `bun install --frozen-lockfile` sekali per job dari `Project/`. Jika versi dependensi dan `bun.lock` berbeda, perbarui lockfile di lingkungan pengembangan dan sertakan dalam perubahan yang sama. [Setup Bun](https://github.com/oven-sh/setup-bun) · [Bun install](https://bun.com/docs/pm/cli/install)

Jalankan `bun run build` dari folder website dan panel untuk menghasilkan aset statis. Catat durasi instalasi dan build per job dengan cache kosong dan cache terisi untuk mengukur dampak penggunaan Bun.

Untuk Rust, pasang versi Blaze yang dicatat di F0.4 sesuai target mesin. Jalankan `blaze check` dan `blaze build` dari `zoku-launcher/src-tauri/` pada target yang kompatibel. Jalankan juga `cargo test --locked` dengan Rust stable untuk memeriksa kompatibilitas kode.

Untuk pengemasan desktop dari `zoku-launcher/`, pilih `bun run tauri build --runner blaze` pada OS yang lolos [validasi distribusi Blaze](10-PENGUJIAN.md#validasi-blaze-per-platform). Gunakan `bun run tauri build` selama hasil integrasi pada OS tersebut masih terbuka. Catat runner dan versi kompiler bersama digest artefak. Setiap perubahan runner menghasilkan kandidat baru yang harus diuji ulang sebelum promosi.

| Pemicu | Pekerjaan | Keluaran |
|---|---|---|
| Pull request | Validasi kontrak dan migrasi, cek tipe UI, format, unit, integrasi dan kompatibilitas klien lama | Laporan pengujian dan pratinjau tanpa kredensial produksi |
| Merge ke cabang utama | Build web dan panel, image API/worker/migrator, CLI Windows/Linux dan adapter JAR. Rekam commit, hash dan dependensi | Arsip statis, binary, JAR dan image OCI di GHCR yang dirujuk dengan digest |
| Kandidat launcher | Runner Windows menghasilkan installer NSIS. Runner Linux menghasilkan AppImage. Buat artefak updater untuk setiap OS | Tanda tangan platform Windows, artefak updater beserta tanda tangan Tauri, SHA-256 dan metadata instalasi. [Windows signing](https://v2.tauri.app/distribute/sign/windows/) · [Tauri updater](https://v2.tauri.app/plugin/updater/) |
| Kandidat modpack | Periksa sumber dan lisensi, bentuk dua manifest, tanda tangani payload dan unggah objek | ID kandidat, hash klien/server, kebutuhan Java dan bukti kompatibilitas |
| Promosi staging | Deploy artefak kandidat dari digest yang sama. Jalankan skenario F5 dan latihan rollback | Laporan [T01–T18](10-PENGUJIAN.md) yang berlaku dan keputusan kelayakan |
| Rilis produksi | Jalankan job terpisah dengan izin produksi setelah bukti ditinjau. Promosikan artefak teruji, jangan build ulang untuk promosi | Catatan rilis, penunjuk terbaru, hasil pemeriksaan eksternal dan pemilik pemantauan |

Gunakan identitas workflow terbatas dan kunci versi aksi pihak ketiga ke commit yang telah ditinjau. Gunakan lingkungan GitHub untuk memisahkan rahasia jika fitur tersedia pada paket repositori. Serialkan deployment per lingkungan agar dua promosi tidak berjalan bersamaan. [GitHub Environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)

**Menjaga artefak tetap sama.** Web memakai jalur API relatif. Untuk installer publik, uji build produksi yang ditandatangani melalui kelompok penguji terbatas dengan konfigurasi final sebelum membuka kanal stabil. Paket staging yang memakai domain atau kunci lain perlu hasil pengujian tersendiri. Kandidat khusus staging tidak dipindahkan ke pemain publik.

## Urutan eksekusi hari rilis

- [ ] **Sebelum perubahan** — catat ID rilis terakhir, cek ruang, cadangan, bukti pemulihan, pemilik rollback dan daftar fitur yang dibuka. Jika rilis perdana, siapkan pengembalian ke halaman menunggu rilis.
- [ ] **Data dan identitas** — ambil titik pemulihan. Terapkan migrasi penambahan yang masih bisa dibaca layanan lama. Lakukan pengisian kolom baru bertahap. Hapus struktur lama setelah masa rollback berakhir pada rilis lain.
- [ ] **Backend** — jalankan API dan worker target. Periksa `livez`, `readyz`, pembacaan akun dan layanan rilis. Uji login, MFA, izin negatif dan CLI pada produksi terbatas.
- [ ] **Panel dan launcher** — pasang panel, unggah installer serta metadata updater, uji instalasi dari tautan kandidat. Bila ada syarat minimum baru, sediakan pembaruan launcher lebih dahulu.
- [ ] **Server dan modpack** — aktifkan masa pemeliharaan, ambil snapshot dunia konsisten, cocokkan versi server dan modpack, uji join terbatas dan sinkronisasi whitelist, lalu alihkan kanal. Tahan akses umum selama kombinasi versi belum serasi.
- [ ] **Website** — unggah HTML serta aset yang cocok. Pastikan Log in, Sign up, unduhan, prasyarat OS, FAQ, panduan dan kontak bantuan sesuai rilis. Verifikasi tautan dan hash dari luar jaringan operator.
- [ ] **Buka layanan** — aktifkan akses publik sesuai daftar yang disetujui. Jalankan T17, periksa laporan staf, alarm, tingkat kegagalan dan status server. Jika ada kegagalan kritis, lakukan [pemulihan](12-OPERASI.md).
- [ ] **Publikasikan pengumuman** — setelah akses dan instalasi berhasil, sampaikan versi, perubahan, langkah instalasi, masalah yang diketahui dan cara meminta bantuan. Gunakan Discord jika integrasinya aktif.

## Catatan rilis yang disimpan

```text
ID rilis / waktu UTC / operator / penanggung jawab pemulihan
Commit / digest API, worker, migrator / versi skema
Build website dan panel / versi CLI
Launcher per OS / artefak updater / fingerprint kunci publik
Minecraft / Java / NeoForge / versi adapter / ID dan hash modpack
Revisi whitelist / titik pemulihan database / snapshot dunia
Cakupan fitur / keputusan D-006 / status Support
Bukti T17 / masalah terbuka / keputusan lanjut atau pulihkan
```

**Siap digunakan** berarti pemain dapat menyelesaikan alur dari website publik hingga bermain, staf mengendalikan akses dan versi melalui API, serta operator mempunyai bukti pemulihan. Jika cakupan publik berbeda dari kebutuhan awal, tuliskan pengecualian itu pada catatan rilis.

---

Sebelumnya — [Rencana pengujian](10-PENGUJIAN.md)  
Selanjutnya — [Operasi dan pemulihan](12-OPERASI.md)
