# 03 · Kazoku Website dan ZokuPanel

[Kembali ke MAIN](MAIN.md)

**Hasil yang dituju** adalah dua antarmuka dengan audiens berbeda. Pemain dapat menemukan unduhan yang sesuai dan mengelola sesi ZokuAccount di situs publik. Staf dapat meninjau dan mengubah data komunitas dari ZokuPanel. Setiap keputusan akses berasal dari ZokuService. [Kontrak API](06-KONTRAK-API.md) · [Hak akses](07-DATA-AKSES.md)

## A. Website publik

Mulai dari [HTML saat ini](../draf/kazoku-website/index.html), [gaya halaman](../draf/kazoku-website/styles.css), [token visual](../draf/kazoku-website/tokens.css) dan aset lokal. Gunakan warna krem, ikon torii, citra desa, serta tombol merah yang sama. Pertahankan navigasi Komunitas, Panduan dan Log in di kanan atas.

| Lokasi | Pekerjaan | Keadaan yang harus terlihat |
|---|---|---|
| Header akun | Hubungkan Log in dan Sign up ke `/auth/login` dan `/auth/register` pada host website. Setelah callback, baca `GET /me` | Tamu melihat pilihan masuk/daftar. Pemain melihat nama dan tombol keluar. Jika sesi habis, tawarkan masuk ulang |
| Tombol utama | Tetap arahkan ke bagian `#unduhan` agar pengguna membaca pilihan platform dan status rilis | Semua orang dapat mencapai panduan dan rilis tanpa login |
| Bagian rilis | Panggil `GET /public/launcher-releases?channel=stable`. Tampilkan hanya artefak siap unduh dengan versi, platform, ukuran, hash dan catatan singkat | Memuat, menunggu rilis, tersedia, atau gagal memeriksa rilis dengan tombol coba lagi |
| Panduan dan FAQ | Ambil persyaratan OS, Java dan akun dari matriks yang lolos uji. Jelaskan perbedaan ZokuAccount dan akun game. Sertakan jalur permohonan whitelist ke staf | Syarat server publik konsisten dengan [keputusan rilis](MAIN.md). Perbarui FAQ sebelum situs mengarahkan ke installer |
| Footer | Identitas pengelola, saluran bantuan, kebijakan privasi dan keterangan independensi Kazoku dari Mojang/Microsoft | Pakai kontak aktif yang sudah disiapkan pemilik. [Pedoman merek Minecraft](https://www.minecraft.net/en-us/usage-guidelines) |

### Urutan pembuatan

1. Siapkan [workspace Bun](02-TAHAP-KERJA.md#menyiapkan-bun) bernama `kazoku-website`. Dari folder aplikasi, jalankan `bun add -d vite typescript`, lalu `bun run dev`. Pertahankan konten utama dan tautan internal dalam HTML. Gunakan `bun run build` untuk menghasilkan situs statis di `dist/`.
2. Implementasikan klien HTTP kecil dari tipe kontrak. Batasi waktu tunggu dan bedakan daftar kosong dari respons gagal. Sajikan URL dengan properti teks aman. Beri tautan download yang memanggil endpoint unduh ketika diklik agar URL sementara selalu baru.
3. Tangani sumber sesi lewat `GET /me`. Gunakan tautan ke alur login yang dilayani Go dan logout via POST dengan token CSRF. Kembalikan pengguna hanya ke rute situs yang diizinkan. Jika JavaScript gagal, sediakan tautan HTML ke halaman unduhan sederhana yang dilayani Go.
4. Sajikan berkas statis hasil build dengan Caddy. Gunakan cache panjang untuk aset bernama hash, validasi ulang HTML dan daftar rilis. Respons sesi pribadi memakai `Cache-Control: no-store`. [Publikasi](11-DEPLOYMENT.md)

## B. ZokuPanel

Bangun aplikasi Svelte terpisah di workspace `zoku-panel/`. Siapkan plugin Svelte untuk Vite dan port pengembangan `5174`. Jalankan `bun run dev` dan `bun run build` dari folder panel. Mulai dari daftar member satu layar, pencarian dan detail. Sajikan melalui host staf. Caddy meminta pemeriksaan sesi ke Go sebelum menyajikan aplikasi. API mengulangi pemeriksaan izin untuk setiap operasi, termasuk saat staf langsung memanggil URL.

| Layar | Tindakan staf | Hasil yang ditampilkan |
|---|---|---|
| Ringkasan | Lihat waktu laporan terakhir, rilis aktif, jumlah pekerjaan tertunda dan kegagalan | Status kedaluwarsa jika laporan server terlambat. Tautkan baris ke pekerjaan atau rilis terkait |
| Member | Catat pengajuan, cari nama/ID, tinjau akun, ubah status dengan alasan dan periksa UUID | Versi data terbaru, perubahan status, audit. Sorot kaitan akun yang belum terverifikasi |
| Whitelist | Pilih server dan UUID, tambahkan atau cabut akses, ulangi sinkronisasi | Bedakan tersimpan, menunggu, diterapkan dan gagal berdasarkan revisi server |
| Modpack | Buat draf, lampirkan sumber berkas, lihat perbedaan, validasi, uji kandidat, promosikan atau pulihkan | Daftar perubahan mod, versi game, loader, checksum dan alasan penolakan |
| Launcher | Pilih hasil CI per OS, lihat bukti tanda tangan, promosikan atau tarik | Versi publik dan tautan website yang benar untuk tiap platform |
| Support | Pilih ZokuAccount dan jenis hak, catat konfirmasi admin, tinjau atau cabut | Masa aktif menurut server, aktor dan alasan. Tinjau kelayakan publik sesuai [MAIN](MAIN.md) |
| Integrasi dan audit | Aktifkan notifikasi, kirim pesan uji ke tujuan terdaftar, lihat log dan pekerjaan gagal | Tujuan tersamarkan, hasil pengiriman, waktu dan ID korelasi |

### Pola kerja untuk semua formulir

- Baca objek beserta `ETag`. Tampilkan nilai lama, draf perubahan dan ringkasan dampak sebelum publikasi, pencabutan, atau rollback.
- Kirim `If-Match` dan, untuk perintah yang bisa diulang, `Idempotency-Key` sesuai kontrak. Tahan tombol selama permintaan berlangsung. Jika koneksi putus, pertahankan kunci dan draf untuk percobaan ulang.
- Pada `202`, buka status pekerjaan sampai ada hasil. Pada `412`, tampilkan perbedaan terbaru sebelum mengirim ulang. Pada `403`, hentikan aksi dan muat ulang daftar izin.
- Sediakan navigasi keyboard, fokus yang kembali ke pemicu dialog, status dengan teks, pesan kesalahan dekat kolom dan tabel yang dapat dipakai pada layar sempit.

**Selesai ketika** pengunjung bisa memilih installer yang sesuai, pemain biasa ditolak di panel, dan staf dapat menelusuri perubahan whitelist sampai konfirmasi server. Gunakan [skenario penerimaan](10-PENGUJIAN.md) untuk membuktikan ketiga alur.

---

Sebelumnya — [Tahap kerja dan persiapan lokal](02-TAHAP-KERJA.md)  
Selanjutnya — [ZokuLauncher](04-ZOKULAUNCHER.md)
