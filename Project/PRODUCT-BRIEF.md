# Product brief — Kazoku Project

**Status:** Draft awal  
**Terakhir diperbarui:** 2026-12-16

## Ringkasan

Kazoku Project terdiri dari website publik, panel staf, launcher Minecraft Java Edition, serta service backend. Tujuan produknya adalah memudahkan pemain memasang modpack Kazoku dan bergabung ke server, sementara staf mengelola anggota, modpack, dan layanan melalui antarmuka yang terhubung ke ZokuService.

## Hipotesis masalah

> Pemain baru mungkin mengalami kesulitan menyiapkan Minecraft, NeoForge, dan modpack yang tepat; staf mungkin menghabiskan waktu untuk memperbarui modpack dan mengelola anggota secara manual.

Hipotesis ini belum divalidasi dengan data pengguna. Gunakan sebagai hal yang perlu diuji, bukan fakta tentang komunitas.

## Nilai yang ditawarkan

- **Untuk pemain:** satu client untuk masuk ke akun Zoku, mengelola identitas Minecraft, memasang profil resmi, dan memperbarui modpack Kazoku.
- **Untuk pemain Support:** dapat menambahkan mod pada profil kustom tanpa menghapus mod dari profil resmi. Kompatibilitas mod tambahan menjadi tanggung jawab pemain.
- **Untuk staf:** satu panel untuk mengelola member, modpack, dan layanan; CLI ZokuService tetap tersedia untuk operasi dan otomasi.

## Pengguna dan kebutuhan

| Pengguna | Kebutuhan utama |
|---|---|
| Pemain baru | Memahami Kazoku, membuat ZokuAccount, memasang launcher, dan mencapai permainan pertama. |
| Pemain reguler | Memperbarui profil resmi dan mengetahui jika ada masalah saat memasang atau meluncurkan game. |
| Pemain Support | Mengakses fitur profil kustom selama hak Support aktif. |
| Staf komunitas | Mengelola member, whitelist, hak Support, dan data rilis modpack. |
| Operator layanan | Menjalankan dan memelihara ZokuService pada Windows atau Linux melalui CLI dan API. |

## Batas produk

### Termasuk dalam arah produk

- Minecraft Java Edition.
- NeoForge; versi Minecraft dan NeoForge ditentukan oleh rilis modpack.
- ZokuAccount wajib sebelum fitur Launcher dapat digunakan.
- Identitas Minecraft dapat dikonfigurasi di Launcher sebagai akun Microsoft atau identitas offline.
- ZokuPanel hanya untuk staf.
- Pemain Support boleh menambahkan mod apa pun pada profil kustom; mod bawaan profil resmi tidak dapat dihapus.
- Profil kustom boleh dicoba untuk masuk ke server. Jika server menolak koneksi, Launcher menyarankan profil resmi.
- ZokuService menyediakan API dan CLI Windows/Linux serta menjadi sumber data utama.

### Di luar cakupan atau belum dijanjikan

- Dukungan Minecraft Bedrock Edition.
- Menjamin setiap mod tambahan berjalan atau kompatibel dengan server.
- Integrasi pembayaran otomatis atau pemilihan penyedia pembayaran. Rincian pembayaran ditunda.
- Pemilihan bahasa pemrograman dan framework.
- Sistem autentikasi server offline yang spesifik; kebutuhannya harus diputuskan sebelum server publik mengandalkan identitas offline.

## Paket Support

Harga yang saat ini disebutkan:

| Paket | Harga yang disebutkan | Masa aktif |
|---|---:|---|
| Lifetime | USD 20 sekali bayar | Tidak kedaluwarsa |
| Bulanan | USD 2 per periode bulanan | Sesuai periode yang telah dibayar |

Kedua paket diasumsikan memberi akses ke fitur Support yang sama; perbedaan yang diketahui saat ini adalah masa aktif. Hak Support dikaitkan ke ZokuAccount dan diaktifkan setelah konfirmasi admin. Mekanisme pembayaran dan perpanjangan belum dirancang.

## Sasaran keberhasilan yang diusulkan

Ukur hasil berikut setelah MVP tersedia. Target angka ditetapkan setelah ada baseline penggunaan.

- Waktu dari membuat ZokuAccount sampai berhasil menjalankan profil resmi dan masuk ke server.
- Persentase instalasi dan pembaruan modpack yang berhasil.
- Jumlah masalah instalasi atau pembaruan yang memerlukan bantuan staf.
- Waktu yang dibutuhkan staf untuk menerbitkan rilis modpack dan memperbarui whitelist.

## Risiko produk utama

1. Identitas akun offline tidak diverifikasi oleh akun Minecraft. ZokuAccount saja di Launcher belum membuktikan identitas pemain ketika koneksi masuk ke server.
2. Mod tambahan dapat membuat profil gagal diluncurkan atau ditolak server.
3. Pendaftaran dan pemulihan ZokuAccount belum ditentukan.
4. Ruang lingkup "System Control" pada ZokuService masih terlalu luas untuk menjadi kebutuhan implementasi.
