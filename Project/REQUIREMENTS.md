# Product and capability requirements

**Status:** Draft; gunakan [Decision log](DECISIONS.md) untuk membedakan keputusan tetap dan hal terbuka.

## 1. Akun dan identitas

| ID | Kebutuhan | Status |
|---|---|---|
| ACC-01 | Pengguna harus memiliki ZokuAccount sebelum dapat memakai fitur utama ZokuLauncher. | Disepakati |
| ACC-02 | Pemain dapat mengonfigurasi identitas Minecraft dari pengaturan Launcher. Tipe yang disebutkan: akun Microsoft dan akun offline. | Disepakati |
| ACC-03 | ZokuAccount, identitas Minecraft, dan status Support harus dibedakan dalam model layanan. | Usulan arsitektur |
| ACC-04 | Metode pendaftaran, pemulihan akun, penautan identitas, serta batas jumlah identitas Minecraft per ZokuAccount ditentukan sebelum desain autentikasi. | Terbuka |
| ACC-05 | Untuk akun Microsoft, Launcher menggunakan alur login resmi yang tidak meminta atau menyimpan kata sandi Microsoft. | Batas produk yang disarankan |
| ACC-06 | Untuk akun offline, aturan verifikasi di server harus ditentukan sebelum whitelist dianggap sebagai bukti identitas pemain. | Terbuka; penting sebelum peluncuran publik |

## 2. Launcher

| ID | Kebutuhan | Status |
|---|---|---|
| LCH-01 | Launcher mendukung Minecraft Java Edition. | Disepakati |
| LCH-02 | Launcher memakai NeoForge sesuai versi yang ditetapkan oleh rilis modpack. | Disepakati |
| LCH-03 | Launcher mengambil metadata rilis dan hak akses melalui API ZokuService. | Disepakati |
| LCH-04 | Launcher memasang dan memperbarui profil resmi sesuai rilis yang dipilih staf. | Disepakati secara arah; detail kanal rilis terbuka |
| LCH-05 | Pemain tidak dapat menghapus mod inti dari profil resmi melalui alur produk. | Disepakati |
| LCH-06 | Pemain Support dapat menambahkan mod apa pun ke profil kustom. | Disepakati |
| LCH-07 | Profil kustom boleh dicoba untuk masuk ke server. Kompatibilitas menjadi tanggung jawab pemain; jika koneksi ditolak, Launcher menyarankan profil resmi. | Disepakati |
| LCH-08 | Launcher menyediakan cara untuk kembali ke profil resmi tanpa menghapus data profil resmi. | Usulan |
| LCH-09 | Launcher menampilkan status instalasi/pembaruan dan pesan kesalahan yang bisa ditindaklanjuti. | Usulan |
| LCH-10 | Sistem operasi, runtime Java, pengaturan memori, dan minimum perangkat didokumentasikan setelah target distribusi ditetapkan. | Terbuka |

## 3. Hak Support

| ID | Kebutuhan | Status |
|---|---|---|
| SUP-01 | Hak Support ditautkan ke ZokuAccount dan diperiksa melalui ZokuService. | Disepakati |
| SUP-02 | Hak Lifetime berharga USD 20 sekali bayar dan tidak kedaluwarsa. | Harga/jenis disebutkan pengguna; mekanisme transaksi ditunda |
| SUP-03 | Hak bulanan berharga USD 2 per periode bulanan. | Harga/jenis disebutkan pengguna; mekanisme transaksi ditunda |
| SUP-04 | Admin mengonfirmasi kelayakan Support melalui ZokuPanel sebelum hak diaktifkan. | Disepakati pada alur awal |
| SUP-05 | Hak Support membuka kemampuan menambahkan mod pada profil kustom. | Disepakati |
| SUP-06 | Perpanjangan otomatis atau manual, masa tenggang, pembatalan, dan perilaku setelah hak bulanan berakhir belum ditetapkan. | Terbuka; pembayaran ditunda |
| SUP-07 | Perilaku yang disarankan saat hak berakhir: profil resmi tetap bisa dipakai; Launcher mengarahkan pengguna ke profil resmi dan tidak menghapus file profil kustom. | Usulan |

## 4. Website dan ZokuPanel

| ID | Kebutuhan | Status |
|---|---|---|
| WEB-01 | Website menjadi landing page untuk Kazoku, komunitas, dan unduhan ZokuLauncher. | Disepakati |
| WEB-02 | Website menyediakan informasi dan panduan dasar untuk pemain. | Usulan |
| PAN-01 | ZokuPanel hanya dapat digunakan staf. | Disepakati |
| PAN-02 | Staf mengelola member dan whitelist melalui Panel atau operasi yang disediakan ZokuService. | Disepakati secara fungsi; hak peran terbuka |
| PAN-03 | Staf mengelola rilis modpack dan versi launcher. | Disepakati secara fungsi |
| PAN-04 | Staf mengelola status Support setelah pemeriksaan admin. | Disepakati |
| PAN-05 | Pengaturan layanan Discord dapat dikelola oleh staf dengan hak yang sesuai. | Masuk draft awal; cakupan detail terbuka |
| PAN-06 | Perubahan administratif penting dicatat agar dapat ditelusuri. | Usulan |

## 5. ZokuService

| ID | Kebutuhan | Status |
|---|---|---|
| SVC-01 | ZokuService menyediakan API, backend, database, dan CLI. | Disepakati |
| SVC-02 | CLI ditujukan untuk Windows dan Linux. | Disepakati |
| SVC-03 | API menjadi perantara Website, ZokuPanel, dan ZokuLauncher; database tidak diakses langsung oleh ketiganya. | Disepakati |
| SVC-04 | Staf dapat mengelola modpack, member/whitelist, integrasi Discord, serta versi modpack dan launcher. | Disepakati sebagai lingkup produk |
| SVC-05 | Pilihan bahasa pemrograman belum ditetapkan. Kandidat yang disebutkan: C++, Rust, Go, dan Java. | Terbuka |
| SVC-06 | Cakupan kontrol sistem, command CLI, bentuk autentikasi API, dan skema izin belum ditetapkan. | Terbuka |

## 6. Kebutuhan kualitas yang diusulkan

Kriteria angka dan target operasi belum ditentukan. Rekomendasi awal untuk dipertimbangkan:

- **Keandalan rilis:** Launcher dapat mendeteksi file yang tidak lengkap atau rusak dan menawarkan perbaikan.
- **Keamanan:** API memeriksa identitas dan hak akses di sisi server; rahasia staf tidak dikirim ke client publik.
- **Pemulihan:** rilis modpack sebelumnya dapat dipilih kembali jika rilis baru bermasalah.
- **Keterpeliharaan:** API dan CLI menggunakan aturan bisnis yang sama agar perubahan member/rilis konsisten.
- **Kinerja:** ukur waktu mulai Launcher, penggunaan memori, dan ukuran unduhan; tetapkan target setelah prototipe.
- **Operasional:** sediakan log error yang cukup untuk dukungan, dengan kebijakan data dan retensi yang ditentukan sebelum peluncuran.

## 7. Pertanyaan yang menghambat desain rinci

1. Bagaimana server memverifikasi pemain offline terhadap ZokuAccount saat koneksi masuk?
2. Bagaimana pendaftaran, login, pemulihan, dan penautan ZokuAccount dilakukan?
3. Apakah satu ZokuAccount boleh memiliki beberapa identitas Minecraft?
4. Sistem operasi apa yang wajib didukung ZokuLauncher?
5. Apakah paket bulanan diperpanjang otomatis atau setelah konfirmasi manual? Detail pembayaran ditunda sesuai arahan pengguna.
6. Apa definisi dan batas aman fitur "System Control"?
