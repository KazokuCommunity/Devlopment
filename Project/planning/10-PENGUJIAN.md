# 10 · Rencana pengujian

[Kembali ke MAIN](MAIN.md)

**Semua skenario di halaman ini masih direncanakan.** Tandai lulus hanya setelah pengujian pada artefak yang akan dirilis. Lampirkan bukti tersaring, versi, waktu, lingkungan, pelaksana dan hasil aktual. [Alur yang diuji](09-ALUR-INTEGRASI.md)

## Lapisan pemeriksaan

| Lapisan | Alat pilihan | Kapan dilakukan |
|---|---|---|
| Unit dan aturan domain | `go test`, `blaze test` untuk iterasi Rust, `cargo test --locked` sebagai pemeriksaan pembanding di CI, Vitest, JUnit melalui Gradle Wrapper | Setiap perubahan pemilik modul. Gunakan jam simulasi untuk masa berlaku dan retry |
| Kontrak | Linter OpenAPI, validasi JSON Schema, contoh respons bersama | Saat kontrak atau klien berubah, bandingkan dengan versi produksi sebelumnya |
| Integrasi | Go dengan PostgreSQL terisolasi, Keycloak uji, layanan berkas dan endpoint simulasi | Sebelum merge untuk transaksi, sesi, izin, migrasi, antrean dan kegagalan dependensi |
| Web | Playwright, pemeriksaan aksesibilitas otomatis dan navigasi keyboard manual | Desktop dan ukuran ponsel, termasuk koneksi lambat, sesi habis dan kegagalan API |
| Desktop dan game | Biner yang dikemas di mesin bersih, dunia staging, akun penguji berhak | Setiap kandidat OS, loader, modpack atau installer. Jalankan alur nyata meski UI sudah diliput tes otomatis |
| Operasional | Uji beban API terkontrol, simulasi kegagalan, pemulihan di lingkungan terpisah | Sebelum publikasi pertama dan setelah perubahan infrastruktur atau format dunia |

## Validasi Blaze per platform

Pada F0.4, ukur Linux x86-64 dan Windows x64 secara terpisah. Gunakan commit, mesin, fitur dan dependensi yang sama. Simpan versi Blaze serta Rust stable karena kedua kompiler dapat berbeda. [Alur build dan debugging](04-ZOKULAUNCHER.md#build-dan-debugging-rust-dengan-blaze)

1. Catat waktu build pertama setelah dependensi tersedia. Lalu ubah satu fungsi yang sama di setiap jalur, ulangi lima kali dengan perubahan setara dan catat median waktu sampai aplikasi kembali siap serta memori puncak. Pisahkan durasi kompilasi dari waktu mulai aplikasi agar biaya JIT ikut terlihat.
2. Bandingkan hasil tes Rust yang sama, termasuk pengujian penuh di Cargo. Pastikan proses Tauri memuat UI, memanggil handler Rust, berhenti di breakpoint dan menampilkan variabel lokal yang benar.
3. Uji paket kandidat di mesin bersih tanpa Blaze terpasang. Periksa instalasi, pembaruan bertanda tangan dan skenario T07, T15 serta T17 saat aplikasinya tersedia. Catat hasil pengembangan dan kelayakan distribusi secara terpisah.

| Target | Versi Blaze | Build ulang Blaze / Cargo | Breakpoint dan variabel | Paket siap distribusi |
|---|---|---|---|---|
| Linux x86-64 | Belum dipilih | Belum diukur | Belum diuji | Belum diuji |
| Windows x64 MSVC | Belum dipilih | Belum diukur | Belum diuji | Belum diuji |

## Matriks penerimaan

**Wajib** menahan publikasi fungsi terkait saat gagal. **Bersyarat** berlaku saat fitur atau platform masuk cakupan publik. Untuk fitur yang ditunda, catat status ditunda beserta alasannya.

| ID | Rujukan | Skenario dan hasil yang harus terlihat | Prioritas |
|---|---|---|---|
| T01 | WEB-01 | Kanal kosong menampilkan menunggu rilis. Saat API gagal, website menampilkan coba lagi. Rilis aktif mengunduh artefak dengan ukuran dan hash yang cocok | Wajib |
| T02 | ACC-01, ACC-04 | Daftar, verifikasi email, login web dan perangkat, pemulihan lalu logout. ID akun konsisten dan sesi dicabut sesuai kebijakan | Wajib |
| T03 | PAN-01, SVC-03 | Pemain membuka URL panel dan operasi staf. Keduanya ditolak. Staf tanpa MFA atau izin sasaran juga ditolak | Wajib |
| T04 | ACC-02, ACC-05, D-006 | Akun game berhak berhasil join. Profil offline, sesi kedaluwarsa dan akun tanpa akses Java mendapatkan alasan jelas sesuai keputusan publikasi. Catat status konflik D-006 tersendiri | Wajib |
| T05 | PAN-02 | Tambah akses satu UUID. Putuskan adapter saat pencabutan. Panel menunjukkan tertunda lalu diterapkan setelah tersambung. Pemain yang aksesnya dicabut gagal masuk kembali | Wajib |
| T06 | SVC-04, PAN-06 | Dua admin mengubah revisi yang sama. Operasi lama menerima `412`. Pengiriman ulang dengan kunci sama hanya membentuk satu efek bisnis dan audit | Wajib |
| T07 | LCH-01–05 | Instalasi bersih memakai Java dan NeoForge sesuai manifest. Ubah mod wajib, lalu jalankan perbaikan. Simpanan pribadi bertahan dan profil resmi dapat masuk | Wajib |
| T08 | LCH-04, LCH-09 | Unduhan terputus, disk penuh atau aplikasi tutup paksa. Lanjutkan instalasi atau pilih versi lengkap sebelumnya. Cegah peluncuran versi setengah jadi | Wajib |
| T09 | LCH-03, PAN-03 | Manifest berubah, hash salah atau jalur keluar direktori. Launcher menolak sebelum aktivasi dan menunjukkan berkas bermasalah | Wajib |
| T10 | PAN-03, SVC-04 | Staf menerbitkan kandidat, mempromosikan dan mengembalikan versi. Website, launcher dan server membaca target yang tepat. Kandidat privat terlindungi | Wajib |
| T11 | SVC-02 | Biner CLI Windows dan Linux menjalankan login, daftar member, perubahan whitelist dan pemeriksaan pekerjaan. Hasil sama dengan panel | Wajib |
| T12 | SUP-01–07 | Aktifkan Lifetime, uji batas akhir bulanan, duplikasi keputusan, pencabutan dan kegagalan API dengan data uji. Berkas tambahan dipertahankan | Bersyarat |
| T13 | LCH-06–08 | Tambah mod kustom kompatibel dan yang bentrok. Mod inti tetap utuh. Saat ditolak, pemain dapat beralih ke profil resmi | Bersyarat |
| T14 | PAN-05 | Discord tidak tersedia atau memberi `429`. Rilis tetap aktif, notifikasi dijadwalkan ulang dan riwayat bisa dilihat staf | Bersyarat |
| T15 | LCH-10 | Uji installer dari website, pembaruan dari versi terdahulu dan pembaruan dengan tanda tangan salah. Versi yang tidak sah ditolak | Wajib per OS |
| T16 | Operasi | Pulihkan database bisnis, identitas, artefak, konfigurasi dan dunia ke lingkungan terisolasi. Verifikasi sesi baru, join, progres dan penolakan akses yang dicabut | Wajib |
| T17 | Rilis | Dari koneksi eksternal dan perangkat bersih, unduh, buat akun, pasang, jalankan, masuk dan sambungkan kembali setelah restart | Wajib |
| T18 | Operasi | Simulasikan API lambat, layanan identitas gagal dan proses game mati secara terpisah. Alarm, status UI dan pemulihan cocok dengan [prosedur insiden](12-OPERASI.md) | Wajib |

## Target kinerja awal

Nilai berikut adalah **usulan untuk pengukuran**. Gunakan hasil F0 untuk menyesuaikan kapasitas serta perangkat acuan sebelum memutuskan batas rilis.

| Ukuran | Target percobaan | Cara memperoleh bukti |
|---|---|---|
| Waktu siap launcher | Maksimal 3 detik untuk layar pertama yang bisa digunakan | Ukur 10 kali mulai dingin per OS, pisahkan waktu autentikasi eksternal |
| Memori setelah 60 detik diam | Maksimal 250 MiB untuk aplikasi dan proses WebView, JVM dicatat terpisah | Catat perangkat, versi OS, metrik memori yang digunakan dan hasil per percobaan |
| API baca internal | p95 di bawah 300 ms pada 25 permintaan/detik selama 10 menit | Bandingkan sebelum dan sesudah rilis, pisahkan transfer objek, login eksternal dan waktu API |
| Sinkronisasi whitelist | Maksimal 30 detik pada koneksi normal | Ukur selisih waktu commit dan konfirmasi dengan jam server, sertakan percobaan saat jaringan pulih |
| Pemulihan | Sesuai target kehilangan data dan waktu pulih per sistem | Rekam awal insiden, titik cadangan yang berhasil dipakai, dan waktu join pertama setelah pemulihan |

## Kapan lanjut ke produksi

1. Jalankan T01–T16 dan T18 yang berlaku di staging serta latihan T17 dengan URL staging. Setiap bukti merujuk ID rilis dan digest yang sama dengan rencana publikasi.
2. Tahan rilis jika ada kehilangan data, kesalahan identitas, izin yang terlewati, tanda tangan gagal, instalasi bersih gagal, atau prosedur pemulihan belum berhasil.
3. Nyatakan OS yang benar-benar diuji, fitur yang diluncurkan, pengecualian dan pemiliknya. Tuntaskan keputusan D-006 sebelum menyebut persyaratan akses pemain sudah dipenuhi.
4. Ikuti [deployment](11-DEPLOYMENT.md) dan ulangi T17 dari jaringan eksternal menggunakan URL produksi. Catat hasil sebelum mengumumkan layanan siap digunakan.

Format satu catatan bukti adalah `ID skenario | commit dan digest | OS atau lingkungan | pelaksana | waktu UTC | hasil aktual | lulus/gagal/ditunda | tautan bukti | tindak lanjut`.

---

Sebelumnya — [Alur lintas komponen](09-ALUR-INTEGRASI.md)  
Selanjutnya — [Deployment dan publikasi](11-DEPLOYMENT.md)
