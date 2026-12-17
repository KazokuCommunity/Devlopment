# 07 · Data dan hak akses

[Kembali ke MAIN](MAIN.md)

**ZokuAccount** mengidentifikasi pengguna Kazoku. **Profil Minecraft** menentukan identitas game. **Keanggotaan**, **izin staf**, **whitelist** dan **Support** masing-masing punya siklus hidup sendiri. Mengaktifkan Support tidak menaikkan hak staf atau memberikan akses server.

## Jalur masuk

| Pemakai | Alur autentikasi yang dipilih | Di mana sesi disimpan |
|---|---|---|
| Situs publik | ZokuService memulai OIDC Authorization Code + PKCE. Logto menangani daftar, verifikasi email, login dan pemulihan | Cookie `__Host-zoku` berisi ID sesi acak. Data sesi ada di backend |
| Staf panel | Klien OIDC terpisah, MFA wajib, pemeriksaan status staf dan izin di Go | Cookie khusus host panel. Gunakan sesi pendek dan autentikasi ulang untuk perubahan sensitif |
| Launcher dan CLI | Dua aplikasi Native Logto terpisah memakai OAuth Device Authorization. Tampilkan kode dan buka situs verifikasi di browser. Hormati interval polling, penolakan dan kedaluwarsa | Access token di memori. Refresh token yang dirotasi di penyimpanan rahasia OS bila tersedia. CLI meminta MFA staf |
| Akun Microsoft untuk game | Browser sistem dan PKCE dengan registrasi Microsoft milik aplikasi. Periksa profil game yang berhak secara terpisah | Token game di proses native atau penyimpanan rahasia OS, terpisah dari sesi ZokuAccount |
| Adapter game | Sertifikat klien per server yang dipetakan ke `server_id` | Kunci privat hanya pada akun proses game. Rotasi dan cabut per host |
| CI rilis | Identitas mesin terbatas pada target dan lingkungan | Perolehan kredensial saat job rilis. Akun CI unggah tidak memegang hak promosi publik |

Konfigurasi Logto mencakup instans terpisah per lingkungan, aplikasi Traditional Web untuk website dan panel, dua aplikasi Native dengan device flow untuk desktop dan CLI, API resource ZokuService, URI callback eksplisit, penyedia email, kebijakan sesi dan MFA. Daftarkan resource agar access token untuk API memiliki audience yang benar. Cocokkan `issuer`, audience, tanda tangan dengan JWKS, waktu kedaluwarsa dan klien yang diizinkan. Untuk staf, periksa bukti MFA dan peran bisnis saat ini. [Alur perangkat Logto](https://docs.logto.io/quick-starts/device-flow) · [Perlindungan API](https://docs.logto.io/api-protection/go/echo)

### Dari login ke akun aplikasi

1. Browser mengawali sesi dengan `state`, `nonce` dan PKCE. Pada callback, Go memeriksa semua nilai, menukar kode, memverifikasi identitas dan merotasi sesi. Set cookie `Secure`, `HttpOnly`, `SameSite=Lax`, `Path=/` tanpa atribut Domain. Validasi Origin dan CSRF untuk perubahan melalui cookie.
2. Buat atau ambil ZokuAccount berdasarkan pasangan unik `issuer` dan `subject` terverifikasi. Pastikan seluruh aplikasi pada satu instans Logto menghasilkan subjek pengguna yang konsisten. Uji bahwa pemain yang sama di web dan launcher menerima `account_id` yang sama meski mengganti alamat email.
3. Berikan peran dasar pemain. Bootstrap admin pertama sekali lewat perintah operator lokal dengan subjek terverifikasi dan audit. Tutup jalur bootstrap setelah admin aktif. Perubahan peran berikutnya memerlukan admin dan meninggalkan riwayat.
4. Logout menghapus sesi lokal, mengakhiri sesi penyedia yang relevan, dan mencabut refresh token jika tersedia. Pemblokiran akun mencabut sesi Kazoku serta menolak permintaan baru berdasarkan status bisnis, termasuk bearer token yang masih berlaku.

## Model data PostgreSQL

Gunakan dua database dan kredensial yang berbeda, `kazoku` dan `logto`. Migrasi ZokuService hanya mengubah `kazoku`. Gunakan ID yang stabil, `timestamptz` dan nomor `version` untuk objek yang dapat disunting bersama. Database Logto dikelola mengikuti [panduan deployment Logto](https://docs.logto.io/logto-oss/deployment-and-configuration).

| Tabel | Kolom dan aturan utama |
|---|---|
| `accounts`, `web_sessions` | ID, issuer, subject, nama tampilan, status. Sesi punya hash ID, host, kedaluwarsa dan waktu pencabutan |
| `roles`, `account_roles` | Peran, aktor pemberi, waktu dan lingkup. Unik untuk akun, peran dan lingkup aktif |
| `members`, `minecraft_identities` | ID anggota, `account_id` bila ditautkan, status, UUID resmi, nama terakhir, sumber verifikasi dan waktu verifikasi. Satu klaim aktif per UUID resmi |
| `servers`, `whitelist_entries` | ID server, revisi target dan aktual, hash, waktu laporan, UUID, status akses dan alasan. Unik per pasangan server dan UUID |
| `support_grants` | ID akun, jenis, awal, akhir opsional, ID keputusan admin, status pencabutan dan alasan. Referensi keputusan unik |
| `releases`, `artifacts`, `channels` | Jenis, target, versi, hash manifest, ID kunci, lokasi objek, hasil validasi dan penunjuk kanal berversi. Unik per jenis, target dan versi |
| `jobs`, `outbox`, `request_results` | Tujuan, peristiwa, revisi, status, sewa, jadwal, kunci idempotensi, sidik permintaan dan hasil |
| `audit_events` | Aktor, tindakan, sasaran, perubahan yang disaring, alasan, waktu, `request_id`. Proses aplikasi biasa hanya menambah catatan |

```mermaid
erDiagram
    ACCOUNTS ||--o{ ACCOUNT_ROLES : memiliki
    ACCOUNTS ||--o{ SUPPORT_GRANTS : menerima
    ACCOUNTS o|--o{ MEMBERS : terkait
    MEMBERS ||--o{ MINECRAFT_IDENTITIES : mendaftarkan
    MINECRAFT_IDENTITIES ||--o{ WHITELIST_ENTRIES : mendapat
    SERVERS ||--o{ WHITELIST_ENTRIES : menerapkan
    RELEASES ||--o{ ARTIFACTS : mencatat
    RELEASES o|--o{ CHANNELS : aktif
    SERVERS ||--o{ JOBS : menyinkronkan
```

Mulai migrasi dari akun dan audit, lanjutkan ke rilis dan pekerjaan, kemudian member, whitelist dan Support. Tambahkan indeks pada `jobs(status, next_attempt_at)`, `audit_events(target_id, created_at)` dan UUID. Simpan perubahan bisnis serta audit dan outbox yang menyertainya secara atomik. [Pola transaksi](05-ZOKUSERVICE.md)

## Matriks hak awal

| Peran | Hak efektif |
|---|---|
| Tamu | Informasi, unduhan stabil, status publik, daftar dan login |
| Pemain | Akun sendiri, manifest aktif dan URL berkas yang diizinkan |
| Penguji | Hak pemain dan kandidat yang ditugaskan |
| Moderator | `member.read`, `member.write`, `whitelist.write`, `server.read` |
| Pengelola rilis | `release.read`, `release.write`, `release.publish`, `server.read` |
| Operator | `server.read`, `server.operate`, `integration.manage`, `audit.read` |
| Admin | Kumpulan izin staf di atas, `support.manage` dan `role.manage` |

Scope anggota berlaku per server bila ada lebih dari satu server. Izin `member.write` mengecualikan perubahan peran, hak Support dan penonaktifan admin. Terapkan penolakan bawaan untuk operasi tanpa izin. Pisahkan akses operator host dari peran panel.

## Aturan yang perlu keputusan produk

- **Identitas game.** Satu profil aktif per instalasi sebagai titik awal. Simpan nama offline hanya lokal. Untuk whitelist publik, simpan UUID sasaran setelah tinjauan staf. Pengakuan nama oleh klien belum membuktikan kepemilikan. Server memverifikasi UUID saat login resmi. Tautan ke akun Kazoku yang belum terbukti tetap berstatus menunggu. [Prosedur server](08-SERVER-MODPACK.md)
- **Keanggotaan.** Usulan `pending → active → suspended` dengan jalur pemulihan oleh staf. Saat penangguhan, cabut akses server terkait dan naikkan revisi. Saat dipulihkan, periksa ulang kelayakan whitelist.
- **Support.** Admin memeriksa konfirmasi dan mengaktifkan hak untuk ID akun ketika kebijakan publik sudah ditetapkan. Lifetime memakai `ends_at = null`. Bulanan memerlukan batas akhir eksplisit. Hak aktif bila waktu server ≥ awal dan < akhir atau akhir kosong, serta belum dicabut. Tolak rentang bulanan kosong dan permintaan duplikat. Perpanjangan, masa tenggang dan transaksi tetap terbuka.
- **Hasil di launcher.** Usulan kedua jenis hak membuka kemampuan sama. Setelah kedaluwarsa, sembunyikan pilihan Main untuk profil kustom, simpan mod tambahan, dan tawarkan profil resmi. Untuk kegagalan jaringan, tampilkan status belum dapat diperiksa.

Buat kebijakan retensi dan penghapusan sebelum mengumpulkan data pemain. Simpan referensi keputusan Support seminimal mungkin. Jaga token, tautan unduh bertanda tangan, isi kredensial dan data pribadi di luar log aplikasi. [Tahap kesiapan](10-PENGUJIAN.md)

---

Sebelumnya — [Kontrak API](06-KONTRAK-API.md)  
Selanjutnya — [Server Minecraft dan modpack](08-SERVER-MODPACK.md)
