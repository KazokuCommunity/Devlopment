# 04A · Referensi Modrinth untuk ZokuLauncher

[Kembali ke MAIN](MAIN.md) · [Rancangan teknis launcher](04-ZOKULAUNCHER.md) · [Buka prototipe interaktif](prototipe-launcher/index.html)

**Keputusan [D-012](../docs/DECISIONS.md)** menetapkan [Modrinth App](https://modrinth.com/app) sebagai rujukan. Usulan untuk Kazoku berangkat dari satu kebutuhan sehari-hari. Setelah masuk dengan ZokuAccount, pemain yang sudah siap bisa kembali ke server dengan menekan **Main** sekali. Jika ada kendala, tombol yang sama menunjukkan tindakan berikutnya.

## Coba alurnya

Buka [index.html](prototipe-launcher/index.html) langsung di browser. Menu **Simulasi** mengganti kondisi awal. Seluruh nama mod, ukuran, versi dan status di prototipe adalah contoh lokal. Sesi ZokuAccount sudah disimulasikan. Memuat ulang halaman mengembalikan kondisi awal.

| Pilih simulasi | Coba tindakan berikut | Hasil yang diharapkan |
|---|---|---|
| Siap bermain | Pilih profil, lalu tekan **Main** | Profil yang dipilih muncul di ringkasan sesi |
| Instalasi baru | Tekan **Pasang**, buka **Unduhan**, jeda dan lanjutkan | Progres tetap ada saat pindah halaman. **Main** tersedia sesudah verifikasi |
| Pembaruan | Tekan **Perbarui**, lalu batalkan dari **Unduhan** | Versi terpasang tetap utuh. Rilis yang diwajibkan server tetap terlihat |
| Mod inti rusak | Tekan **Perbaiki** | Hanya berkas inti yang rusak yang diunduh ulang |
| Mod bentrok | Tekan **Main**, lihat log, lalu **Coba profil resmi** | Pilihan berpindah ke profil resmi. Tambahan masih ada di profil kustom |
| Tanpa Support | Periksa pemilih profil dan daftar mod | Profil resmi tetap bisa dimainkan. Mod inti hanya bisa dilihat |

## Pola yang diambil

| Rujukan resmi | Adaptasi yang diusulkan untuk Kazoku |
|---|---|
| [Halaman Play dan akses cepat ke instance terakhir](https://modrinth.com/news/article/app-personalization/) | Satukan pilihan profil dan tombol bermain di **Beranda**. Satu server dan satu modpack cukup ditampilkan dalam satu banner. Ingat profil terakhir yang berhasil dijalankan per ZokuAccount. |
| [Instalasi yang terikat ke modpack](https://support.modrinth.com/en/articles/8797558-unlinking-an-instance) | Pertahankan hubungan kedua profil dengan rilis Kazoku. Hilangkan opsi *Unlink*. Support dapat mengelola tambahan secara terpisah agar pembaruan inti tetap berjalan. |
| [Pengelola unduhan di versi 0.21.0](https://modrinth.com/news/changelog/app/0.21.0) | Tampilkan progres di navigasi dan rincian di **Unduhan**. Pemain bisa berpindah layar, menjeda, melanjutkan, membatalkan atau mengulangi unduhan yang gagal. |
| [Pengaturan Java](https://support.modrinth.com/en/articles/8797659-java-installations) | Tampilkan Java yang ditemukan dan versi yang diminta manifest. Arahkan pemain ke **Pengaturan** jika keduanya berbeda. |
| [Perbaikan instalasi](https://support.modrinth.com/en/articles/8797637-repairing-an-instance) dan [log Minecraft](https://support.modrinth.com/en/articles/9005261-minecraft-logs) | Sediakan **Profil → Instalasi → Perbaiki** untuk kerusakan berkas dan **Profil → Log** untuk diagnosis sesi tertentu. Pisahkan masalah instalasi dari penolakan server. |
| [Pustaka Rust Theseus](https://github.com/modrinth/code/blob/main/packages/app-lib/Cargo.toml) dan [aplikasi desktop Modrinth](https://github.com/modrinth/code/blob/main/apps/app/package.json) | Pisahkan pengelolaan profil, unduhan dan proses game di Rust dari tampilan Svelte melalui perintah Tauri. Pertahankan [Bun dan Blaze](04-ZOKULAUNCHER.md#build-desktop-dengan-bun-dan-tauri) pada alur pengembangan Kazoku. |

Gunakan [mockup Kazoku](../docs/assets/zoku-launcher-mockup.png) untuk warna gelap, aksen merah, gerbang torii dan panorama desa. **Profil** di sini berarti instalasi game beserta daftar modnya. Akun Minecraft tetap di **Pengaturan**. Rancangan awal tidak memerlukan akun Modrinth, akses API Modrinth, katalog publik, impor modpack lain atau pemilihan loader bebas.

## Beranda dan unduhan

Pada kunjungan pertama, pilih profil resmi. Tampilkan langkah yang belum selesai untuk akun Minecraft, Java dan pemasangan modpack. Pada kunjungan berikutnya, muat kembali profil terakhir yang masih diizinkan. Tampilkan status server terpisah dari kesiapan berkas lokal.

| Kondisi | Tindakan utama | Respons launcher |
|---|---|---|
| Sesi ZokuAccount belum valid | **Masuk** | Selesaikan login sebelum menampilkan data profil |
| Identitas game atau Java belum siap | **Atur akun** atau **Atur Java** | Buka bagian yang perlu dilengkapi dan kembali ke profil yang sama |
| Versi launcher di bawah batas minimum | **Perbarui launcher** | Jalankan updater aplikasi sebelum memperbarui modpack |
| Profil belum terpasang atau rilis berubah | **Pasang** atau **Perbarui** | Tampilkan perubahan versi, kebutuhan ruang dan ukuran unduhan berdasarkan selisih berkas |
| Transfer aktif, dijeda atau gagal | **Lihat unduhan**, **Lanjutkan** atau **Coba lagi** | Buka pekerjaan yang sudah ada. Cegah unduhan ganda |
| Mod wajib hilang atau berubah | **Perbaiki** | Cocokkan ulang berkas dengan manifest bertanda tangan |
| Siap | **Main** | Periksa ulang izin profil dan rilis, lalu mulai game satu kali |

Rust mengirim tahap, ID pekerjaan, ID profil, rilis, byte selesai dan byte total ke UI. Tampilkan perkiraan waktu hanya ketika laju transfer stabil. Saat verifikasi atau aktivasi berlangsung, tampilkan nama tahap dan hentikan kontrol transfer. Jika pekerjaan dibatalkan, pertahankan instalasi lengkap sebelumnya. Jika server mewajibkan versi baru, tetap tawarkan **Perbarui**. [Transaksi pemasangan](04-ZOKULAUNCHER.md#transaksi-pemasangan)

## Profil kustom dan pemulihan

1. **Profil → Mod** memisahkan **Mod inti** dan **Tambahan saya**. Mod inti selalu terkunci. Setelah konfirmasi Support dari ZokuService, pemain boleh menambahkan mod apa pun dari berkas lokal ke profil kustom. Beri peringatan jika ID, loader atau dependensi bentrok. Lindungi berkas inti dari penimpaan.
2. Pemain boleh mencoba masuk dengan profil kustom dan bertanggung jawab atas kompatibilitasnya. Bila game gagal atau server menolak, tawarkan **Lihat log** dan **Coba profil resmi**. Bila penyebab belum diketahui, tulis “Game tertutup sebelum sesi selesai” dan hindari menuduh mod tertentu. Masalah whitelist diarahkan ke staf.
3. **Coba profil resmi** hanya mengubah pilihan profil. Periksa ulang kesiapan sebelum mengaktifkan **Main**. Pengguna dapat kembali ke profil kustom dan menonaktifkan tambahan satu per satu. **Perbaiki** menjaga tambahan, dunia, tangkapan layar dan preferensi pemain.
4. Kelompokkan log per sesi dan bedakan log game, laporan crash dan kegagalan JVM. Samarkan token, jalur pribadi, alamat jaringan serta isi percakapan. Tampilkan pratinjau sebelum pemain menyalin ringkasan. Hindari unggahan otomatis.
5. Jika hak Support berakhir, usulan awal mengembalikan pilihan ke profil resmi dan mempertahankan tambahan. Jika pengecekan gagal karena jaringan, tampilkan **Periksa lagi**. [Siklus hak Support](07-DATA-AKSES.md)

## Hubungan dengan ZokuService

| Kebutuhan | Sumber data dan pelaksana |
|---|---|
| Sesi dan Support | Rust membaca `GET /me` saat masuk, membuka Profil dan sebelum menjalankan profil kustom |
| Status server dan versi | `GET /public/servers/kazoku` untuk kabar server. `GET /servers/kazoku/active-release` untuk memilih rilis |
| Isi modpack | Rust memverifikasi `GET /releases/{id}/manifest`, menghitung selisih lokal dan meminta `POST /releases/{id}/download-links` hanya untuk berkas yang diperlukan |
| Pilihan profil, transfer dan diagnosis | Rust menyimpan data lokal per akun. Svelte menampilkan status melalui IPC Tauri. Pergantian layar tidak memulai transfer baru |

Detail integrasi tersedia di [kontrak API](06-KONTRAK-API.md), [manifest](08-SERVER-MODPACK.md) dan [diagram alur pemain](09-ALUR-INTEGRASI.md#b-pemain-menjalankan-minecraft). Kerjakan profil resmi dan unduhan di F3, kemudian pengelolaan tambahan dan pemulihan profil kustom di F4. Gunakan [skenario T07–T09 dan T13](10-PENGUJIAN.md) untuk menilai aplikasi desktop sesungguhnya.
