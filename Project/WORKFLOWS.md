# Workflow produk

Semua alur di bawah masih berupa draft. Langkah bertanda **Usulan** perlu dikonfirmasi sebelum implementasi.

## 1. Pemain baru

1. Pemain membaca informasi Kazoku dan panduan server di Website.
2. Pemain mengunduh dan membuka ZokuLauncher.
3. Launcher meminta pemain membuat atau masuk ke ZokuAccount sebelum fitur utama dapat digunakan.
4. Pemain membuka pengaturan dan menambahkan identitas Minecraft: Microsoft atau offline.
5. Launcher meminta metadata modpack dan status akses dari ZokuService.
6. Pemain memilih profil resmi dan memasangnya.
7. Launcher memvalidasi kelengkapan file, menampilkan status, lalu meluncurkan Minecraft Java Edition dengan NeoForge sesuai rilis.
8. Pemain mencoba bergabung ke server Kazoku.

**Terbuka:** metode pendaftaran ZokuAccount dan validasi identitas akun offline di sisi server.

## 2. Pemain reguler memperbarui modpack

1. ZokuService menerbitkan metadata rilis baru.
2. Launcher memberi tahu pemain bahwa profil resmi memiliki pembaruan.
3. Launcher mengunduh file rilis dan memeriksa integritasnya.
4. Jika proses gagal, Launcher memberi pesan yang bisa ditindaklanjuti dan menawarkan percobaan ulang/perbaikan.
5. **Usulan:** staf dapat mengembalikan rilis sebelumnya jika rilis terbaru bermasalah.

## 3. Pemain Support membuat profil kustom

1. Pemain mengajukan konfirmasi Support menggunakan ZokuAccount-nya.
2. Admin memeriksa dan mengaktifkan hak Support pada ZokuPanel.
3. Launcher membaca status aktif dari API ZokuService.
4. Pemain membuat profil kustom yang tetap memuat mod dari profil resmi.
5. Pemain menambahkan mod yang diinginkan. Launcher menjelaskan bahwa kompatibilitasnya menjadi tanggung jawab pemain.
6. Pemain boleh mencoba profil kustom di server Kazoku.
7. Jika koneksi ditolak atau game gagal berjalan, Launcher menyarankan profil resmi. **Usulan:** profil resmi tetap utuh dan dapat dipilih kapan saja.

**Terbuka:** apa yang dapat dilakukan terhadap profil kustom setelah hak bulanan berakhir. Rekomendasi awal: profil resmi tetap terbuka dan file kustom tidak dihapus.

## 4. Mendapatkan hak Support

1. Pemain memilih hak Lifetime atau bulanan dan menyertakan ZokuAccount saat mengajukan konfirmasi.
2. Admin meninjau konfirmasi.
3. Admin menyetujui atau menolak pengajuan di ZokuPanel.
4. Jika disetujui, ZokuService mencatat jenis hak dan masa berlakunya.
5. Launcher membaca hak tersebut dari API.

Harga yang disebutkan: Lifetime USD 20 sekali bayar; bulanan USD 2 per periode bulanan. Pembayaran otomatis, perpanjangan, dan detail transaksi tidak termasuk rancangan saat ini.

## 5. Staf menerbitkan rilis modpack

1. Staf menyiapkan modpack dan metadata rilis.
2. Rilis mencatat versi Minecraft Java, versi NeoForge, daftar mod, serta data file yang diperlukan Launcher. **Usulan:** catat juga versi Java yang dibutuhkan.
3. Staf memvalidasi dan menguji rilis.
4. Staf menerbitkan rilis melalui ZokuPanel atau CLI ZokuService.
5. ZokuService menyimpan metadata dan menyediakan file melalui mekanisme distribusi yang dipilih.
6. Launcher mengambil rilis dan memperbarui profil resmi pemain.

**Terbuka:** tahapan persetujuan, kanal rilis, lingkungan uji, dan prosedur rollback.

## 6. Staf mengelola member dan whitelist

1. Staf mencari atau memilih member di ZokuPanel.
2. Staf memperbarui status member atau whitelist sesuai hak aksesnya.
3. Perubahan diterapkan oleh ZokuService dan diteruskan ke integrasi server yang kelak dipilih.
4. **Usulan:** catat siapa yang membuat perubahan dan kapan.

**Terbuka:** relasi antara ZokuAccount, nama Minecraft, UUID, dan identitas yang dipakai server offline.
