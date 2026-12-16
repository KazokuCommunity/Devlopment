# 05 · ZokuService

[Kembali ke MAIN](MAIN.md)

**Satu implementasi aturan bisnis** melayani website, panel, launcher, CLI dan adapter server. Gunakan satu modul Go dengan titik masuk berikut. Nama perintah di halaman ini adalah target implementasi.

| Program | Pengguna dan fungsi |
|---|---|
| `zokuservice serve` | Proses HTTP, sesi web, API v1, health check dan endpoint updater |
| `zokuservice worker` | Validasi asinkron, rekonsiliasi pekerjaan, notifikasi Discord, pembersihan data sementara |
| `zoku` | CLI staf Windows dan Linux. Gunakan HTTPS dan izin yang sama dengan panel |
| `migrator` | Tugas satu kali untuk migrasi SQL dengan kredensial khusus deployment |

## Cara membangun backend

1. Inisialisasi modul Go pada `zoku-service/`. Baca konfigurasi saat startup dan gagalkan startup bila sumber identitas, basis data atau asal web yang wajib belum tersedia. Pisahkan pengaturan rahasia dari nilai publik.
2. Buat migrasi pertama, koneksi pgx dengan batas koneksi dan timeout, query bernama untuk sqlc, serta transaksi domain. [Rancangan tabel](07-DATA-AKSES.md)
3. Tambahkan router `net/http`, batas ukuran badan, ID permintaan, log terstruktur, penghentian teratur, `GET /livez` dan `GET /readyz`. Pasang autentikasi dan pemeriksaan per rute sebelum membuka operasi staf.
4. Implementasikan fitur per alur lengkap. Contoh pertama, buat rilis launcher → daftarkan artefak → validasi → promosikan → tampilkan daftar publik → unduh. Sertakan kesalahan ketika berkas atau tanda tangan hilang. [Kontrak](06-KONTRAK-API.md)
5. Tambahkan modul member, whitelist, manifest modpack, Support, audit dan status server. UI web dan CLI memanggil layanan melalui kontrak yang sama. Simpan semua perubahan terkait dalam satu transaksi.
6. Tambahkan pekerja dan pemantauan. Hentikan penerimaan pekerjaan baru saat shutdown, selesaikan pekerjaan berjalan sampai batas waktu dan lepaskan sewa yang belum selesai.

## Susunan modul internal

| Paket dalam `internal/` | Tanggung jawab dan batas |
|---|---|
| `httpapi`, `auth` | Validasi input, sesi, token, peran dan scope. Terjemahkan kesalahan domain ke HTTP |
| `members`, `access` | Status anggota, kaitan identitas, whitelist yang diinginkan dan nomor revisi |
| `support` | Hak berdasarkan ID akun dan waktu server. Periksa penugasan ganda dan catat pencabutan |
| `releases`, `artifacts` | Aturan publikasi, sasaran OS, pemetaan objek, tanda tangan, penunjuk rilis dan URL sementara |
| `servers`, `jobs` | Heartbeat, status pemeliharaan, rekonsiliasi whitelist dan hasil pekerjaan |
| `audit`, `notifications` | Peristiwa perubahan, notifikasi dan percobaan ulang. Kegagalan pengiriman tidak membatalkan transaksi bisnis |
| `store`, `clients` | Query hasil sqlc, koneksi S3, pembaca kunci publik dan klien HTTP keluar dengan timeout |

## Keandalan perubahan

Contoh pencabutan whitelist melalui panel atau CLI.

1. Ambil aktor dari sesi terverifikasi. Cek izin `whitelist.write`, server tujuan, revisi yang diberikan dan kunci idempotensi.
2. Kunci baris versi server. Dalam satu transaksi, ubah daftar, naikkan revisi, simpan audit, pekerjaan sinkronisasi serta hasil permintaan yang dapat dipakai ulang. Balas `202` setelah commit.
3. Adapter server mengambil keadaan yang diinginkan dan mengonfirmasi revisi yang benar-benar dipakai. Tampilkan status menunggu selama belum ada konfirmasi. [Algoritme rekonsiliasi](08-SERVER-MODPACK.md)
4. Jika staf mencabut akses karena insiden, tunjukkan apakah sesi aktif juga sudah berakhir. Operator dapat menangani pemain aktif melalui konsol game terbatas saat sinkronisasi macet. [Penanganan insiden](12-OPERASI.md)

Untuk pekerjaan keluar, pekerja mengambil sejumlah kecil baris outbox memakai transaksi singkat dan sewa waktu. Lepas transaksi sebelum memanggil layanan luar. Simpan jumlah percobaan, jadwal berikut dan kode hasil. Setelah proses mati, pekerja lain dapat mengambil ulang sewa kedaluwarsa. Gunakan ID peristiwa tetap untuk mengenali duplikasi.

## CLI yang perlu dibuat

| Contoh perintah | Hasil dan izin |
|---|---|
| `zoku auth login` dan `zoku auth logout` | Login perangkat di browser dan cabut sesi CLI. Terapkan MFA staf |
| `zoku server status kazoku` | Lihat versi aktif, waktu laporan dan selisih revisi whitelist |
| `zoku member list --query Aki` | Pencarian terbatas untuk pengelola member |
| `zoku whitelist add kazoku <uuid>` | Validasi identitas, tampilkan target, kembalikan ID pekerjaan |
| `zoku whitelist remove kazoku <uuid> --reason "Permintaan anggota"` | Cabut akses, simpan alasan dan revisi |
| `zoku release create --kind modpack --manifest ./manifest.json` | Buat draf dari berkas lokal, lalu lampirkan artefak sesuai kontrak |
| `zoku release create --kind launcher --version 1.0.0 --target windows-x86_64` | Contoh draf installer Windows. Gunakan versi dan target dari build |
| `zoku release upload <id> --file <path> --type installer` | Dapatkan izin unggah, kirim objek, cocokkan ukuran dan hash. Ulangi untuk updater dan bukti tanda tangan |
| `zoku release validate <id>` dan `zoku release promote <id> --channel stable` | Validasi dahulu, promosikan setelah bukti kandidat tersedia |
| `zoku release rollback <id> --reason "Gagal masuk"` | Pulihkan penunjuk ke rilis kompatibel yang ditentukan, rekam audit |
| `zoku release withdraw <id> --reason "Artefak rusak"` | Tarik rilis dan pilih versi aman sesuai lingkungan. Jika rilis perdana ditarik, biarkan kanal kosong |
| `zoku job show <id>` dan `zoku job retry <id>` | Lihat hasil atau ulangi pekerjaan yang memenuhi syarat |

Buat keluaran manusia dan `--json`, kode keluar terpisah untuk sukses, akses ditolak, kesalahan input dan gangguan jaringan. CLI menyimpan profil lingkungan dan menampilkan sasaran sebelum perubahan penting. Untuk percobaan ulang, gunakan kunci permintaan yang sama. Penggunaan `--wait` berhenti pada timeout dengan ID pekerjaan yang masih dapat diperiksa.

## Discord dan System Control

Mulai dari notifikasi rilis dan jadwal pemeliharaan melalui webhook. Operator memasang URL rahasia di penyimpanan konfigurasi. Panel hanya menampilkan ID tujuan dan status. Batasi tujuan ke yang telah didaftarkan, matikan mention otomatis, hormati `Retry-After` dan sertakan ID peristiwa. Jika pengiriman putus sebelum hasil diterima, duplikasi masih mungkin terjadi. [Discord Webhooks](https://docs.discord.com/developers/resources/webhook)

Sediakan tindakan eksplisit untuk melihat kesehatan, mengubah pengumuman pemeliharaan, meminta sinkronisasi dan mengulang pekerjaan. Pengumuman pemeliharaan adalah status informasi. Penghentian koneksi pemain dan restart proses tetap dilakukan operator host sesuai [prosedur deployment](11-DEPLOYMENT.md). Jalankan backend tanpa akses shell jarak jauh, soket Docker atau kredensial superuser database.

---

Sebelumnya — [ZokuLauncher](04-ZOKULAUNCHER.md)  
Selanjutnya — [Kontrak API](06-KONTRAK-API.md)
