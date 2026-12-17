# 12 · Operasi dan pemulihan

[Kembali ke MAIN](MAIN.md)

**Pemilik operasi** memantau layanan dari sisi pemain dan sisi server. Simpan daftar kontak, jadwal piket, alamat sistem pemantauan dan lokasi rahasia di inventaris privat tim. Hubungkan setiap insiden dengan [catatan rilis](11-DEPLOYMENT.md) dan bukti yang sudah disaring.

## Metrik dan tindakan awal

| Gejala | Sinyal | Tindakan awal |
|---|---|---|
| Website terbuka, akun gagal masuk | Keberhasilan callback, kegagalan penerbit token, waktu respons Logto dan penyedia email | Bandingkan situs, launcher dan panel. Cocokkan waktu, issuer dan callback. Pertahankan informasi publik saat login terganggu |
| API bermasalah | `livez` untuk proses, `readyz` untuk koneksi database dan kesiapan skema, distribusi latensi, 5xx dan pool koneksi | Hentikan promosi, periksa migrasi dan koneksi, lalu pulihkan revisi aplikasi bila sesuai |
| Whitelist berbeda | Selisih revisi target/aktual, waktu heartbeat dan umur pekerjaan tertua | Periksa adapter, sertifikat dan hash snapshot. Bila pencabutan mendesak, gunakan konsol lokal dan catat tindakan |
| Pemain gagal memperbarui | Kegagalan penerbitan URL, objek hilang, kesalahan hash, kegagalan installer per versi | Hentikan promosi, tutup distribusi artefak rusak dan periksa penyimpanan serta tanda tangan |
| Pemain terputus atau dunia lambat | Proses game, durasi tick, memori JVM, jeda GC, disk dan catatan mod | Bandingkan rilis aktif dengan versi terakhir yang sehat. Tahan perubahan dunia tambahan bila ada risiko kehilangan progres |
| Discord gagal | Umur outbox, percobaan gagal dan `429` | Perbaiki tujuan atau batas laju. Ulangi pekerjaan notifikasi secara terpisah |
| Cadangan macet | Waktu backup sukses terakhir, umur arsip database dan hasil restore terakhir | Perbaiki kapasitas atau izin penyimpanan dan jalankan cadangan pengganti sebelum perubahan berisiko |

Beri alarm segera untuk kegagalan integritas atau kehilangan akses admin. Sebagai ambang awal, beri peringatan bila heartbeat terlambat tiga interval atau revisi whitelist tertinggal lebih dari 30 detik pada jaringan normal. Sesuaikan setelah hasil pengukuran F5. Kirim pemberitahuan insiden juga ke jalur independen seperti email operator saat Discord sendiri bermasalah.

## Cadangan dan sasaran pemulihan

RPO adalah batas kehilangan data yang ditargetkan. RTO adalah waktu pemulihan yang ditargetkan. Angka di bawah merupakan usulan perencanaan kapasitas. Buktikan kelayakan pada ukuran data aktual sebelum menjanjikannya kepada komunitas.

| Sistem | Mekanisme | Target awal |
|---|---|---|
| Data Kazoku dan Logto | Cadangan otomatis, arsip log transaksi untuk pemulihan ke waktu tertentu, salinan terenkripsi terpisah, serta konfigurasi instans, aplikasi dan rahasia pemulihan | RPO 15 menit, RTO 2 jam |
| Dunia Minecraft | Snapshot konsisten setiap jam, sebelum perubahan dan cadangan harian di lokasi terpisah bersama metadata modpack, konfigurasi dan versi server | RPO 1 jam, RTO 4 jam |
| Berkas rilis | Versi objek, retensi artefak lama, hash, kunci publik dan metadata yang menunjuk rilis tepat | Pertahankan set aktif dan sebelumnya. Target pemulihan distribusi 1 jam |
| Konfigurasi dan kunci | Infrastruktur dalam kontrol versi dan salinan kunci privat terenkripsi dengan akses terbatas. Latih pengembalian hak operator | Pulihkan konfigurasi sebelum membuka layanan yang bergantung padanya |

Gunakan mekanisme snapshot yang menjaga konsistensi world save. Bila penyimpanan tidak mendukung snapshot konsisten saat game aktif, jadwalkan jeda simpan atau penghentian tertib dan revisi RPO sesuai kemampuan. Contoh retensi awal adalah tujuh salinan harian dan empat mingguan. Kendalikan akses dan masa simpan sesuai kebijakan privasi. [Continuous archiving PostgreSQL](https://www.postgresql.org/docs/17/continuous-archiving.html)

## Cara memilih pemulihan

| Kegagalan | Langkah untuk operator | Bukti pulih |
|---|---|---|
| Website atau panel | Alihkan paket statis ke versi sebelumnya. Validasi ulang cache HTML dan aset terkait | Tautan, login dan navigasi bekerja dari browser baru |
| API atau worker | Hentikan rollout, hentikan konsumsi pekerjaan yang berisiko, kembalikan digest lama yang kompatibel dengan skema, mulai ulang secara tertib | `readyz`, satu baca dan satu perubahan beraudit berhasil, antrean diproses tanpa efek ganda |
| Migrasi merusak data | Tahan penulisan, simpan keadaan sekarang, tentukan titik sebelum insiden, pulihkan ke database baru dan cocokkan transaksi yang perlu diputar ulang | Hubungan akun, hak, penunjuk rilis, audit dan daftar akses konsisten. Ganti koneksi setelah verifikasi |
| Modpack atau adapter | Tutup koneksi baru, hentikan proses dengan tertib, pertahankan salinan keadaan gagal. Kembalikan pasangan versi server dan modpack beserta snapshot bila format berubah | Join nyata, progres dan whitelist cocok dengan revisi pemulihan |
| Launcher rusak | Tarik versi, hentikan tawaran updater yang bermasalah dan pulihkan tautan installer aman. Untuk perangkat yang sudah memperbarui, terbitkan perbaikan bertanda tangan dengan versi lebih tinggi | Instalasi bersih dan pembaruan dari versi rusak keduanya berhasil |
| Integritas atau kunci rilis dipertanyakan | Bekukan distribusi dan penandatanganan, isolasi sumber insiden, cocokkan artefak dari sumber tepercaya, rotasi kredensial. Jika akar kepercayaan updater hilang, gunakan installer pemulihan melalui jalur tepercaya terpisah | Artefak baru lolos pemeriksaan independen dan jalur unduh bermasalah telah ditutup |

### Latihan pemulihan menyeluruh

1. Pilih snapshot dan titik waktu yang saling cocok. Buat lingkungan terisolasi dengan email dan Discord keluar dimatikan. Gunakan salinan data yang terlindungi.
2. Pulihkan konfigurasi identitas, kedua database, objek versi aktif, aplikasi, adapter, dunia dan konfigurasi permainan sesuai urutan dependensi. Pastikan pasangan issuer dan ID subjek Logto tetap cocok dengan akun Kazoku.
3. Cabut sesi lama. Periksa keputusan pemblokiran, pencabutan whitelist, perubahan admin dan Support yang terjadi setelah titik cadangan. Terapkan kembali perubahan penting sebelum membuka akses.
4. Periksa pekerjaan tertunda sebelum mengaktifkan pekerja untuk mencegah publikasi dan notifikasi ulang. Jalankan T02, T03, T05, T07 dan T16 sesuai [matriks uji](10-PENGUJIAN.md).
5. Rekam titik data terakhir yang selamat, waktu pemulihan nyata, ketidaksesuaian dan penanggung jawab perbaikan. Saat kejadian produksi, buka layanan bertahap dan beri tahu pemain bila ada perubahan progres.

## Rutinitas setelah rilis

- **Hari pertama** — amati login, unduhan, join dan permintaan bantuan. Kelompokkan masalah menurut versi serta platform. Simpan jalur komunikasi staf selama masa pemantauan.
- **Harian** — periksa kegagalan tugas, cadangan, kapasitas disk dan keterlambatan sinkronisasi.
- **Mingguan** — tinjau perubahan akses, performa launcher, masalah modpack dan kebutuhan patch. Catat waktu dari unduh sampai join serta tahap pemain paling sering berhenti dengan data seminimal mungkin.
- **Bulanan dan sebelum migrasi besar** — latih restore, tinjau izin akses, verifikasi cadangan kunci dan perbarui matriks kompatibilitas.

Untuk menutup insiden, dokumentasikan waktu awal, dampak pemain, rilis terpengaruh, keputusan pemulihan, bukti pulih, data yang hilang dan tindakan pencegahan dengan pemiliknya.

---

Sebelumnya — [Deployment dan publikasi](11-DEPLOYMENT.md)  
Kembali ke [MAIN](MAIN.md) untuk mencatat status rilis.
