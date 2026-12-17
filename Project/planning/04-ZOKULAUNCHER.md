# 04 · ZokuLauncher

[Kembali ke MAIN](MAIN.md)

**Target awal** adalah aplikasi Windows x86-64 dan Linux x86-64 yang dapat memasang, memperbaiki dan menjalankan profil Kazoku. Gunakan [mockup launcher](../docs/assets/zoku-launcher-mockup.png) untuk merancang Beranda, Profil dan Pengaturan. Pastikan semua platform yang ditawarkan benar-benar lulus [matriks penerimaan](10-PENGUJIAN.md).

**Rujukan antarmuka** — gunakan [adaptasi Modrinth App](04A-REFERENSI-MODRINTH.md) dan [prototipe interaktif](prototipe-launcher/index.html) untuk melihat cara pemain kembali ke profil terakhir, memantau unduhan dan memulihkan instalasi. ZokuService tetap menentukan rilis aktif dan hak Support.

## Batas antarmuka dan proses native

| Bagian | Implementasi |
|---|---|
| UI Svelte + TypeScript | Tampilkan status akun, profil, versi, ruang yang diperlukan, kemajuan, tombol Main dan pilihan pemulihan |
| Tauri 2 | Izinkan perintah Rust yang diperlukan jendela utama. Batasi asal konten ke aset yang dikemas. Buka login eksternal di browser sistem. [Capabilities](https://v2.tauri.app/security/capabilities/) |
| Rust | Modul `account`, `minecraft`, `manifest`, `download`, `profiles`, `launch`, `update` dan `diagnostics`. Rust memiliki token, direktori, verifikasi dan proses anak |
| Penyimpanan | Secret Service di Linux atau Credential Manager di Windows untuk rahasia. Preferensi dan penunjuk versi aktif per akun di direktori data aplikasi. Jika tempat rahasia terkunci, gunakan sesi memori |
| Distribusi | Installer NSIS Windows dan AppImage Linux. Sertakan artefak updater yang sesuai dan tanda tangan dari pipeline rilis. [Updater Tauri](https://v2.tauri.app/plugin/updater/) |

Perintah IPC yang direncanakan meliputi `sign_in`, `get_profile_status`, `prepare_profile`, `pause_download`, `resume_download`, `cancel_download`, `repair_profile`, `launch_game` dan `sign_out`. UI mengirim ID profil, rilis atau pekerjaan. Rust memeriksa kepemilikan, memetakan ID ke lokasi aman dan membatasi tujuan server. Kirim peristiwa kemajuan per pekerjaan dan batasi laju pembaruan tampilan. Saat pemain berpindah layar, Rust tetap menjalankan unduhan dan menyimpan statusnya.

## Build desktop dengan Bun dan Tauri

Daftarkan `zoku-launcher/` sebagai [workspace Bun](02-TAHAP-KERJA.md#menyiapkan-bun). Di folder tersebut, pasang CLI Tauri 2 dengan `bun add -d @tauri-apps/cli@2` dan tambahkan skrip `"tauri": "tauri"` di `package.json`. Atur `build.beforeDevCommand` ke `bun run dev`, `build.beforeBuildCommand` ke `bun run build` dan `build.frontendDist` ke `../dist` di `src-tauri/tauri.conf.json`. Pastikan `build.devUrl` sama dengan alamat server Vite launcher.

Bun menjalankan Vite dan CLI Tauri. Tauri menyiapkan aset, konfigurasi aplikasi dan pengemasan. Gunakan Blaze untuk membangun bagian Rust mengikuti alur berikut. [Tauri dan Vite](https://v2.tauri.app/start/frontend/vite/)

## Build dan debugging Rust dengan Blaze

Setelah [menyiapkan Blaze](02-TAHAP-KERJA.md#menyiapkan-blaze), gunakan perintah berikut dari `zoku-launcher/src-tauri/` untuk mengerjakan Rust. Ulangi perintah yang relevan setelah menyunting kode agar Blaze bisa menggunakan kembali hasil sebelumnya. [Perintah Blaze](https://github.com/indexable-inc/blaze)

| Kebutuhan | Perintah | Kapan digunakan |
|---|---|---|
| Periksa kode | `blaze check` | Saat mengedit fungsi atau mengubah tipe |
| Uji perubahan | `blaze test` | Saat memperbaiki logika Rust yang memiliki tes |
| Bangun biner lokal | `blaze build` | Saat memeriksa hasil kompilasi inkremental. Secara bawaan biner memakai JIT |
| Kompilasi fungsi di awal | `blaze build --emit=precompiled` | Saat membandingkan waktu mulai atau memeriksa biner di debugger |

### Menjalankan aplikasi lengkap

Tauri menyediakan opsi `--runner`. Perlakukan kompatibilitas Blaze dengan argumen, fitur Rust dan lokasi keluaran yang diharapkan Tauri sebagai percobaan F0.4 per OS. Jalankan dari `zoku-launcher/`. [Referensi CLI Tauri](https://v2.tauri.app/reference/cli/)

| Tujuan | Perintah yang diuji dengan Blaze | Jalur Cargo jika integrasi belum cocok |
|---|---|---|
| Menjalankan UI dan proses Rust | `bun run tauri dev --runner blaze` | `bun run tauri dev` |
| Membuat paket kandidat | `bun run tauri build --runner blaze` | `bun run tauri build` |

Untuk menelusuri bug, pasang breakpoint pada handler Rust yang dipanggil UI, misalnya `prepare_profile`. Hubungkan CodeLLDB di Linux atau Visual Studio Windows Debugger di Windows ke proses inti ZokuLauncher. Picu tindakan dari UI, periksa variabel lokal dan lakukan satu langkah eksekusi. Jika proses di-restart setelah perubahan, hubungkan kembali debugger. Bila simbol atau breakpoint gagal, gunakan build debug Cargo untuk sesi tersebut. [Panduan debugger Tauri](https://v2.tauri.app/develop/debug/vscode/)

Jika integrasi penuh terkendala dependensi native, gunakan Blaze pada modul logika Rust yang dapat dibangun secara mandiri, seperti pemeriksaan manifest. Catat hasil per platform di [rencana pengujian](10-PENGUJIAN.md#validasi-blaze-per-platform) sebelum memilih runner untuk [distribusi desktop](11-DEPLOYMENT.md).

## Urutan implementasi

1. **Kerangka.** Buat proyek Tauri dengan UI lokal. Kunci versi dependensi, tetapkan ID aplikasi yang stabil dan buat satu paket kosong untuk masing-masing OS. Periksa WebView, pemilihan folder dan sesi tunggal sebelum membuat pengunduh.
2. **ZokuAccount.** Sebelum masuk, tampilkan login, pendaftaran dan bantuan. Gunakan alur perangkat Logto dengan kode verifikasi dan buka URL verifikasi di browser sistem. Rust memeriksa `GET /me`, memisahkan data per `account_id` dan menghapus rahasia sesi saat keluar. Detail alur di [data dan akses](07-DATA-AKSES.md).
3. **Akun game.** Di Pengaturan, lakukan login Microsoft melalui browser sistem memakai klien publik terdaftar dan Authorization Code dengan PKCE. Selesaikan pertukaran resmi Xbox/Minecraft sesuai akses aplikasi, periksa hak bermain dan profil Java. Perlakukan login Microsoft sukses dan kepemilikan game sebagai dua hasil berbeda. Jaga token di proses native. [Microsoft Identity](https://learn.microsoft.com/en-us/entra/identity-platform/msal-authentication-flows)
4. **Profil lokal offline.** Bedakan nama lokal dan profil Java terverifikasi. Tampilkan batas akses pada layar pemilihan akun. Untuk server publik, arahkan pemain ke identitas yang berhak sesuai [status D-006](MAIN.md). ZokuAccount tetap wajib untuk fitur utama launcher.
5. **Persiapan game.** Minta versi rilis dan manifest dari API, verifikasi, periksa arsitektur CPU, ruang, direktori dan versi Java. Temukan Java yang sesuai atau pandu pemasangan dari distribusi tepercaya. Gunakan sumber sah untuk game, pustaka, aset dan pemasang NeoForge sesuai versi. Simpan hasil pemasangan per versi.
6. **Main.** Bentuk classpath, pustaka native dan argumen JVM dari metadata game dan loader. Jalankan proses anak langsung dengan direktori kerja terisolasi. Tutup akses ganda pada profil yang sama, pantau kode keluar dan kurangi penggunaan UI selama bermain. Samarkan token serta jalur pribadi pada log.
7. **Pemulihan.** Jika game gagal mulai, tunjukkan penyebab yang diketahui dan **Perbaiki**. Untuk profil tambahan yang gagal atau ditolak, sediakan **Coba profil resmi**. Jika alasan server tidak dapat dideteksi, tetap hadirkan bantuan setelah game ditutup tanpa menebak penyebab.
8. **Pembaruan mandiri.** Periksa endpoint updater per OS, arsitektur dan versi. Verifikasi tanda tangan bawaan sebelum menginstal. Tunda restart sampai permainan dan penulisan profil selesai. Simpan jalan pemulihan melalui installer resmi.

## Transaksi pemasangan

```mermaid
flowchart TD
  A[Ambil manifest aktif] --> B{Tanda tangan dan versi cocok?}
  B -->|Tidak| C[Tolak rilis dan pertahankan versi aktif]
  B -->|Ya| D[Hitung selisih dan ruang kosong]
  D --> E[Unduh ke folder sementara]
  E --> F{Semua ukuran dan hash cocok?}
  F -->|Tidak| G[Ulangi berkas gagal atau batalkan]
  G -->|Coba lagi| E
  G -->|Batal| C
  F -->|Ya| H[Siapkan instance baru]
  H --> I[Alihkan penunjuk versi aktif]
  I --> J[Siap dimainkan]
```

- Gunakan cache berbasis SHA-256. Unduh file sementara pada volume yang sama dengan tujuan. Lanjutkan sebagian hanya bila sumber dan identitas berkas masih sama. Tangani URL yang kedaluwarsa dengan meminta alamat baru.
- Tolak jalur absolut, segmen induk, tautan yang keluar direktori, duplikasi nama yang bentrok di Windows dan arsip yang melampaui batas ukuran. Periksa hash juga saat memakai ulang cache.
- Tulis jurnal pemasangan, lalu ganti penunjuk versi dengan mekanisme penggantian berkas aman untuk OS terkait. Pada crash, pilih versi terakhir yang lengkap. Jangan timpa save, screenshot, pengaturan pribadi atau mod tambahan ketika memperbaiki instalasi.
- Simpan satu versi sebelumnya sampai versi baru berhasil dijalankan. Server mungkin mengharuskan versi baru walau berkas lama masih tersimpan. Tampilkan status ini dengan jelas.

## Profil resmi dan kustom

Profil resmi mengikuti daftar berkas wajib pada [manifest](08-SERVER-MODPACK.md). Pemain reguler mendapatkan profil ini. Periksa berkas terkelola dan mod asing sebelum menjalankan. Tawarkan pemindahan berkas asing ke folder karantina dengan persetujuan pemilik.

Saat hak Support aktif, buat instance kustom dari rilis dasar yang sama. Tambahan pengguna disimpan terpisah dan dapat berupa mod apa pun. Tolak penggantian, penghapusan atau penonaktifan mod inti melalui launcher. Tunjukkan konflik ID mod dan dependensi. Larangan penghapusan berlaku pada pengelolaan oleh launcher. Pemilik perangkat tetap menguasai berkas lokal, sehingga server harus memeriksa kompatibilitas dan aturan bermain sendiri.

Jika rilis inti berubah, bangun ulang instance kustom dan simpan seluruh tambahan. Jika Support berakhir, usulan awal adalah kembali ke profil resmi dengan tambahan tetap tersimpan. Ketika API gagal mengonfirmasi hak, tawarkan pemeriksaan ulang tanpa mengubah status permanen. [Aturan Support](07-DATA-AKSES.md)

**Selesai ketika** instalasi bersih dan pembaruan kedua berhasil di kedua OS sasaran, gangguan jaringan dapat dipulihkan, serta pengguna dapat kembali dari profil bermasalah tanpa kehilangan data.

---

Sebelumnya — [Kazoku Website dan ZokuPanel](03-WEBSITE-PANEL.md)  
Selanjutnya — [ZokuService](05-ZOKUSERVICE.md)
