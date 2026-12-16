# 08 · Server Minecraft dan modpack

[Kembali ke MAIN](MAIN.md)

**Rilis modpack adalah satu kesatuan versi** yang mengikat daftar mod, Minecraft, NeoForge, Java, konfigurasi terkelola dan kebutuhan server. Versi launcher dapat diperbarui terpisah selama memenuhi batas minimum. [Penerapan di desktop](04-ZOKULAUNCHER.md) · [Publikasi](11-DEPLOYMENT.md)

## 1. Susun matriks kecocokan

1. Buat daftar mod wajib dan dependensi transitif. Tandai sisi `client`, `server` atau `both`, sumber resmi, versi, lisensi, izin distribusi ulang serta hash berkas.
2. Mulai uji dengan Minecraft 1.21.1 dan Java 21 x64. Tentukan build NeoForge yang memenuhi semua batas mod. Jika mod utama memerlukan seri lain, ulangi pemilihan Java, loader, adapter dan pemasang. Kunci kombinasi setelah masuk ke dunia uji berhasil. [NeoForge 1.21.1](https://docs.neoforged.net/docs/1.21.1/gettingstarted/)
3. Instal server khusus dari sumber yang diizinkan. Pengelola meninjau EULA sebelum menjalankan server. Pisahkan folder runtime, mod/config terkelola, data dunia dan cadangan. Pasang hanya mod yang mendukung sisi server.
4. Sediakan artefak milik Kazoku dan mod yang berizin melalui penyimpanan rilis. Untuk mod yang tidak mengizinkan mirror, gunakan distribusi penerbit yang diizinkan atau ganti mod jika instalasi otomatis mustahil. Game dan update berasal dari sumber resmi. [EULA Minecraft](https://www.minecraft.net/en-us/eula) · [Pedoman distribusi mod](https://www.minecraft.net/en-us/usage-guidelines)
5. Siapkan dunia staging terisolasi. Lakukan join, simpan progres, putuskan koneksi, restart dan join ulang. Uji juga klien dengan versi lama, mod yang hilang dan mod kustom yang bentrok.

## 2. Bentuk manifest

Contoh struktur untuk satu **payload klien**. Nilai dengan kurung sudut adalah tempat pengisian saat build. Contoh ini sengaja belum berisi nomor build NeoForge dan hash produksi.

```json
{
  "schema_version": 1,
  "release_id": "pack_001",
  "pack_version": "1.0.0",
  "minecraft": "1.21.1",
  "neoforge": "<build-yang-lulus>",
  "java_major": 21,
  "min_launcher": "1.0.0",
  "server_id": "kazoku",
  "files": [
    {
      "path": "mods/contoh.jar",
      "side": "both",
      "source_id": "artifact_001",
      "size_bytes": 125000,
      "sha256": "<64-digit-heksadesimal>",
      "required": true
    }
  ]
}
```

Buat `contracts/manifest.schema.json`. Syarat minimal adalah tipe data tepat, versi tak kosong, jalur relatif unik, ukuran positif, SHA-256 valid, cakupan sisi dan sumber yang diizinkan. Pisahkan manifest server privat dari data pemain. Berkas konfigurasi personal, kredensial dan dunia tidak masuk manifest klien.

Tanda tangani byte UTF-8 asli payload dengan Ed25519 di pipeline tepercaya. Simpan payload dan tanda tangan sebagai objek tetap. Balasan API memakai `data.payload_base64`, `data.signature_base64` dan `data.key_id`. Launcher mendekode, memverifikasi byte dengan kunci publik tepercaya, lalu memeriksa skema, `server_id`, `release_id` dan versi minimum. Tautan sementara diterbitkan terpisah setelah ID sumber dan hash dicocokkan. Rencanakan rotasi kunci melalui versi launcher yang mempercayai kunci lama dan baru sebelum berpindah penanda tangan.

## 3. Dari draf ke rilis aktif

| Status | Langkah dan syarat |
|---|---|
| `draft` | Staf menyiapkan daftar mod, perbedaan dari rilis terdahulu, metadata dan sumber |
| `validating` | Pekerja memeriksa format, dependensi, artefak dan tanda tangan. Kegagalan dicatat per berkas. Draf yang direvisi harus ditandatangani lagi |
| `ready` | Bekukan isi. Promosi ke kanal `candidate` menunjuk ID ini untuk penguji |
| Kandidat lulus | Catat ID build server, hash kedua manifest, bukti join, hasil uji migrasi dunia dan versi pemulihan |
| Kanal `stable` | Operator mengoordinasikan server dan penunjuk rilis. Hanya rilis `ready` dengan bukti yang cocok yang boleh dipilih |
| `withdrawn` | Hentikan penerbitan tautan baru, pindahkan kanal terdampak ke rilis aman dan pertahankan catatan audit |

Kanal adalah **penunjuk** ke rilis. Satu rilis bisa dipakai oleh dua kanal. Upload revisi dengan ID baru agar pengguna yang masih memasang versi sebelumnya mendapatkan isi yang konsisten. Cek ulang target tanda tangan dan hasil pengujian ketika promosi.

## 4. Adapter whitelist dalam ZokuService

Buat modul Java dengan Gradle Wrapper di `zoku-service/integrations/neoforge/` dan pasang khusus di server. Tugasnya merekonsiliasi whitelist bawaan dan melaporkan versi serta kondisi game. Registrasikan pekerjaan saat server siap dan hentikan koneksi saat server dimatikan. Uji cara kerja API server pada build NeoForge terpilih sebelum membekukan kontrak.

1. **Identitas.** Rilis publik memakai verifikasi sesi Minecraft resmi dengan `online-mode=true` dan whitelist aktif. Staf meninjau UUID resmi melalui prosedur keanggotaan. Saat kepemilikan perlu dikaitkan ke ZokuAccount, usulan verifikasi adalah kode singkat sekali pakai yang dibuat di dalam sesi game terautentikasi dan dikonfirmasi pemilik akun di web. Masukkan fitur penautan mandiri hanya setelah kebijakan disepakati. Untuk tahap awal, pisahkan daftar UUID yang disetujui dan kaitan akun yang belum terbukti.
2. **Pengambilan.** Adapter melakukan polling HTTPS keluar dengan mTLS per server, `If-None-Match` dan jeda bertahap jika gagal. Gunakan thread I/O terpisah. Verifikasi target, kelengkapan snapshot dan nomor revisi. Tangguhkan penerapan data rusak atau lama.
3. **Penerapan.** Pada thread server, bandingkan snapshot lengkap dengan daftar UUID yang dikelola. Gunakan operasi server untuk perubahan dan simpan hasil menurut mekanisme game. Lindungi akses operator pemulihan melalui jalur lokal terpisah. Cegah dua penulis mengubah daftar secara diam-diam.
4. **Konfirmasi.** Baca balik daftar aktual. Hitung SHA-256 dari UUID huruf kecil terurut yang dipisahkan LF tanpa baris kosong penutup. Kirim revisi dan hash ke API. Konfirmasi lama atau hash berbeda tidak boleh menghasilkan status berhasil. Laporan heartbeat memuat ID rilis server, versi adapter dan revisi aktual.
5. **Gangguan.** Bila API terputus, pertahankan daftar sah terakhir dan tandai sinkronisasi tertunda. Jika server baru belum memiliki snapshot tepercaya, tahan penerimaan pemain sampai sinkronisasi berhasil. Bila pencabutan mendesak, operator mencabut akses dan mengakhiri sesi dari konsol lokal. Rekonsiliasi ulang sesudah koneksi pulih.

Untuk profil kustom, server memeriksa kompatibilitas game dan aturan permainan secara konsisten. Status Support mengatur fitur pengelolaan di launcher. Hindari ketergantungan login game pada peran Discord, kepemilikan produk eksternal atau manfaat transaksi. [Ketentuan server dan mod](https://www.minecraft.net/en-us/usage-guidelines)

## 5. Pergantian rilis dengan perubahan dunia

Jadwalkan pemeliharaan, beri tahu pemain, tutup akses baru di sisi server, selesaikan sesi, simpan dunia dan hentikan proses secara tertib. Ambil snapshot dunia beserta versi mod dan konfigurasi. Mulai kandidat pada salinan data lebih dahulu. Setelah bukti tersedia, jalankan server target, cocokkan heartbeat, lakukan join penguji dan alihkan kanal pemain. Buka kembali akses.

Saat gagal, tentukan apakah format dunia telah berubah. Jika berubah, pulihkan pasangan snapshot dunia serta runtime yang sesuai sebelum membuka kembali layanan. Memindahkan penunjuk modpack saja dapat meninggalkan dunia yang tidak terbaca. [Prosedur pemulihan](12-OPERASI.md)

---

Sebelumnya — [Data dan hak akses](07-DATA-AKSES.md)  
Selanjutnya — [Alur lintas komponen](09-ALUR-INTEGRASI.md)
