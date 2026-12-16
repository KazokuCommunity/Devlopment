# 06 · Kontrak API

[Kembali ke MAIN](MAIN.md)

**Status dokumen** — rancangan kontrak v1 untuk pembuatan `contracts/openapi.yaml`. Buat skema dan contoh respons sebelum menulis handler. Gunakan contoh yang sama untuk UI, CLI dan integrasi backend. [OpenAPI 3.1](https://spec.openapis.org/oas/v3.1.0.html)

## Konvensi

- Prefiks `https://api.kazoku.example/api/v1` untuk desktop dan CLI. Browser memanggil `/api/v1` di host website atau panel. Caddy meneruskan ke ZokuService. Nama host `.example` adalah contoh yang perlu diganti.
- Semua rute pada tabel di bawah memakai prefiks tersebut, kecuali blok yang menyebut rute di luar prefiks. JSON memakai `snake_case`, ID buram berupa string, waktu UTC RFC 3339, ukuran dalam byte dan hash SHA-256 heksadesimal.
- Balasan objek biasa memakai `data`. Daftar memakai `data` berupa array, `next_cursor` bernilai string atau `null`, serta parameter `limit` dan `cursor`. Urutkan dengan pasangan waktu dan ID agar halaman konsisten.
- Cookie sesi host untuk browser, bearer token untuk desktop/CLI, sertifikat klien mTLS untuk adapter dan identitas rilis khusus CI. Verifikasi izin terhadap objek target. [Model identitas dan izin](07-DATA-AKSES.md)
- Untuk `POST` yang membuat efek bisnis, kirim `Idempotency-Key` unik per niat. Simpan hasil dan hash input bersama aktor dan rute selama periode retry, usulan awal 24 jam. Kunci sama dan payload sama mengembalikan hasil awal. Payload berbeda menghasilkan `409`. Periksa izin terkini sebelum memutar ulang hasil.
- Saat mengubah sumber daya yang sudah ada, kirim `If-Match` dari `ETag` terakhir. Untuk perubahan whitelist gunakan versi koleksi server. Untuk promosi gunakan versi penunjuk kanal dari `GET /staff/channels/{id}`. Kembalikan `428` bila prasyarat wajib hilang, `412` jika versi tertinggal. Periksa pengulangan permintaan sah sebelum menolak versi lama.

## Publik, sesi dan pemain

| Metode dan rute | Pemanggil | Hasil |
|---|---|---|
| `GET /public/launcher-releases?channel=stable` | Website | `200` daftar installer stabil per platform, array kosong sebelum rilis |
| `GET /public/downloads/{artifact_id}` | Browser | `302` ke URL sementara setelah mengecek installer masih dipublikasikan. `410` jika ditarik |
| `GET /public/servers/{id}` | Website, launcher | Nama, alamat bermain, waktu laporan, status dan pesan pemeliharaan publik |
| `GET /me` | Sesi valid | ID ZokuAccount, nama, status, izin efektif dan hak Support |
| `GET /servers/{id}/active-release` | Launcher | ID rilis modpack, versi minimum launcher, ID manifest dan status kompatibilitas |
| `GET /releases/{id}/manifest` | Launcher | Dokumen manifest bertanda tangan untuk versi yang dapat diakses. Kandidat memerlukan izin pengujian |
| `POST /releases/{id}/download-links` | Launcher | Kirim daftar hash dalam rilis tersebut. Terima tautan sementara beserta waktu kedaluwarsa. Batasi jumlah per permintaan |

Rute browser **di luar prefiks** pada host web dan panel adalah `GET /auth/login`, `GET /auth/callback`, `GET /auth/session` dan `POST /auth/logout`. Rute `GET /auth/register` hanya pada website. `GET /auth/session` mengembalikan status sesi dan token CSRF untuk permintaan perubahan. `GET /downloads` pada website menyajikan halaman HTML sederhana sebagai cadangan. `GET /auth/check-staff` khusus pemeriksaan internal Caddy.

Untuk updater Tauri, gunakan `GET /updates/{target}/{arch}/{current_version}` di host API, di luar prefiks. Kembalikan `204` jika belum tersedia. Jika ada, kirim objek langsung berisi `version`, `url`, `signature`, serta `notes` dan `pub_date` bila tersedia. Petakan target dan arsitektur ke artefak updater yang cocok. Format ini mengikuti klien Tauri. [Kontrak updater](https://v2.tauri.app/plugin/updater/)

## Staf, integrasi, dan mesin

| Metode dan rute | Izin atau identitas | Perubahan dan keluaran |
|---|---|---|
| `GET /staff/overview` | `server.read` | Kesehatan server, versi dan ringkasan pekerjaan tanpa data privat member |
| `GET /staff/members?q=...` dan `GET /staff/members/{id}` | `member.read` | Daftar dan detail, termasuk kaitan UUID yang diperbolehkan |
| `POST /staff/members` | `member.write` | Buat pengajuan berstatus `pending` untuk UUID resmi, dengan referensi permohonan staf. Kaitan ZokuAccount bersifat opsional |
| `PATCH /staff/members/{id}` | `member.write` | Status, alasan dan versi terbaru. Buat pekerjaan pencabutan bila akses terdampak |
| `GET /staff/accounts/{id}` | `support.manage` atau `role.manage` | Ambil hanya bagian yang sesuai izin, termasuk versi, riwayat hak atau daftar peran |
| `PUT /staff/accounts/{id}/roles` | `role.manage` | Perbarui peran staf dengan autentikasi ulang dan audit. Pertahankan sedikitnya satu admin aktif |
| `GET /staff/servers/{id}/whitelist` | `member.read` | Daftar UUID, status dan revisi yang diinginkan serta diterapkan |
| `PUT` atau `DELETE /staff/servers/{id}/whitelist/{uuid}` | `whitelist.write` | Tetapkan atau cabut akses. `202` dan ID pekerjaan. Untuk DELETE kirim alasan melalui header `X-Change-Reason` berupa kode alasan |
| `POST /staff/servers/{id}/sync` dan `PUT /staff/servers/{id}/maintenance` | `server.operate` | Sinkronkan ulang atau ubah pengumuman saja |
| `POST /staff/accounts/{id}/support-grants` dan `POST /staff/support-grants/{id}/revoke` | `support.manage` | Aktifkan atau cabut hak setelah keputusan admin. Input paket, rentang waktu, referensi konfirmasi dan alasan |
| `GET /staff/releases` dan `GET /staff/releases/{id}` | `release.read` | Status, perbedaan versi, bukti pemeriksaan dan metadata |
| `POST /staff/releases` dan `POST /staff/releases/{id}/artifacts` | `release.write` atau CI terbatas | Draf, jenis rilis dan lokasi upload sementara khusus objek. Selesaikan unggah sebelum validasi |
| `POST /staff/releases/{id}/validate` | `release.write` atau CI terbatas | `202` pekerjaan pengecekan isi, asal, ukuran, hash, tanda tangan dan kecocokan |
| `POST /staff/releases/{id}/withdraw` | `release.publish` | Tarik rilis dengan alasan dan target pemulihan. Perbarui kanal terkait secara atomik, atau kosongkan jika belum ada rilis aman |
| `GET /staff/channels/{id}` | `release.read` | Versi penunjuk untuk kombinasi produk, target dan kanal |
| `POST /staff/channels/{id}/promotions` | `release.publish` | Rilis tujuan, operasi `promote` atau `rollback`, alasan dan bukti. `201` setelah penunjuk berpindah |
| `GET /staff/jobs/{id}` dan `POST /staff/jobs/{id}/retry` | Izin membaca atau mengulang operasi asal | Status, jumlah percobaan, galat terakhir dan pekerjaan pengganti jika berlaku |
| `GET /staff/audit` | `audit.read` | Riwayat tersaring menurut aktor, jenis, objek dan waktu |
| `PUT /staff/discord` dan `POST /staff/discord/test` | `integration.manage` | Tujuan terdaftar, peristiwa aktif dan pekerjaan pengiriman percobaan |
| `GET /internal/servers/{id}/whitelist` | Adapter mTLS terikat ke server | Snapshot penuh dan revisi, `304` bila `If-None-Match` masih cocok |
| `PUT /internal/servers/{id}/applied-revision` dan `PUT /internal/servers/{id}/heartbeat` | Adapter mTLS terikat ke server | Konfirmasi revisi dan hash, laporan versi nyata, waktu serta status. [Sinkronisasi](08-SERVER-MODPACK.md) |

Hanya host privat adapter menyajikan `/api/v1/internal/`. Endpoint `GET /livez`, `GET /readyz` dan `GET /metrics` tersedia di jaringan operasional di luar prefiks. Sediakan `GET /staff/discord` dan `GET /staff/servers/{id}/maintenance` untuk membaca konfigurasi yang disamarkan beserta versinya.

## Contoh transaksi yang menyambungkan panel dan server

Nilai berikut hanya untuk ilustrasi. Panel sudah membaca revisi 17 dan mengirim penambahan anggota.

```http
PUT /api/v1/staff/servers/kazoku/whitelist/123e4567-e89b-42d3-a456-426614174000 HTTP/1.1
Content-Type: application/json
If-Match: "wl-17"
Idempotency-Key: 43b40ea7-75db-4e67-a50d-0baa1472de40
X-CSRF-Token: <token-sesi>
Cookie: __Host-zoku=<sesi-staf>

{"member_id":"mem_42","reason":"Persetujuan staf"}
```

```http
HTTP/1.1 202 Accepted
Location: /api/v1/staff/jobs/job_81
Content-Type: application/json

{"data":{"job_id":"job_81","status":"pending","desired_revision":18,"applied_revision":17}}
```

Panel membaca `Location`. Tampilkan **Diterapkan** hanya setelah adapter mengonfirmasi revisi dan isi yang cocok. Bila revisi lebih baru sudah menggantikan permintaan ini, tampilkan status `superseded` dan baca ulang akses efektif.

## Respons kesalahan

Gunakan `application/problem+json` dengan ekstensi `code` untuk logika UI dan `request_id` untuk bantuan. Batasi detail publik sehingga rahasia dan informasi internal tetap terlindungi. [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html)

```json
{
  "type": "about:blank",
  "title": "Precondition Failed",
  "status": 412,
  "code": "whitelist_revision_changed",
  "detail": "Daftar akses sudah berubah. Muat ulang sebelum menyimpan.",
  "request_id": "req_82"
}
```

| Kode | Perlakuan klien |
|---|---|
| `400`, `422` | Perbaiki bentuk permintaan atau nilai kolom |
| `401`, `403` | Perbarui sesi satu kali bila kedaluwarsa. Untuk izin ditolak, hentikan aksi |
| `404`, `410` | Muat ulang daftar atau arahkan pengguna ke rilis yang masih tersedia |
| `409`, `412`, `428` | Tampilkan konflik atau versi yang diperlukan dan pertahankan draf |
| `429`, `503` | Ikuti `Retry-After`, beri jeda bertahap dan batasi percobaan |
| `500`, timeout | Tampilkan ID permintaan jika tersedia. Periksa pekerjaan atau ulangi dengan kunci sama |

**Perubahan kontrak.** Tambahan opsional tetap di v1. Untuk perubahan yang memutus kompatibilitas, sediakan v2 berdampingan, uji launcher versi sebelumnya, umumkan masa transisi dan pantau pemakaian sebelum mematikan versi lama. [Skenario integrasi](10-PENGUJIAN.md)

---

Sebelumnya — [ZokuService](05-ZOKUSERVICE.md)  
Selanjutnya — [Data dan hak akses](07-DATA-AKSES.md)
