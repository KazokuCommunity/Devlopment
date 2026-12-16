# 09 · Alur lintas komponen

[Kembali ke MAIN](MAIN.md)

Ikuti satu permintaan dari sisi pengguna sampai efeknya terlihat. Semua rute bisnis di bawah mengacu pada [kontrak v1](06-KONTRAK-API.md). Kegagalan di satu langkah harus bisa dikenali oleh pengguna dan ditelusuri dengan ID permintaan atau ID pekerjaan.

## A. Pengunjung mengunduh launcher dan membuat akun

```mermaid
sequenceDiagram
    actor P as Pemain
    participant W as Website
    participant S as ZokuService
    participant I as Keycloak
    participant B as Penyimpanan rilis
    P->>W: Buka landing page
    W->>S: GET /public/launcher-releases
    alt Installer stabil tersedia
        S-->>W: Versi dan artefak per platform
        P->>W: Pilih platform
        W->>S: GET /public/downloads/{id}
        S-->>W: 302 ke URL sementara
        W->>B: Unduh installer
        B-->>P: Berkas yang dipilih
    else Belum rilis
        S-->>W: Daftar kosong
        W-->>P: Menunggu rilis perdana
    end
    P->>W: Sign up atau Log in
    W->>S: Mulai sesi browser
    S-->>P: Arahkan ke penyedia identitas
    P->>I: Daftar atau masuk
    I-->>P: Callback dengan kode
    P->>S: Buka callback di host website
    S->>I: Tukar kode dan periksa identitas
    S-->>W: Sesi aman dan kembali ke situs
    W->>S: GET /me
    S-->>W: Akun dan hak terkini
```

Pemain dapat mengunduh lebih dahulu atau mendaftar lebih dahulu. Sesi browser sudah aktif tetap memerlukan otorisasi perangkat ketika masuk ke launcher. Jika unduhan sudah ditarik, muat ulang daftar. [Website](03-WEBSITE-PANEL.md)

## B. Pemain menjalankan Minecraft

**Sebelum join pertama**, usulan awal memakai jalur bantuan komunitas yang dicantumkan di panduan. Pemain menyampaikan nama profil Java ke staf. Staf mencocokkan UUID resmi sasaran, mencari pengajuan sebelumnya, lalu mencatat member, meninjau dan mengaktifkannya. Setelah menambah UUID ke whitelist, staf menunggu konfirmasi seperti alur C sebelum memberi kabar. Identitas saat koneksi tetap diperiksa server. Hubungan dengan ZokuAccount memerlukan bukti pemilik tersendiri sesuai [model akun](07-DATA-AKSES.md).

```mermaid
sequenceDiagram
    actor P as Pemain
    participant L as ZokuLauncher
    participant I as Keycloak
    participant S as ZokuService
    participant M as Layanan resmi Minecraft
    participant F as Sumber berkas
    participant G as Game dan server
    P->>L: Buka aplikasi
    opt Sesi ZokuAccount perlu diotorisasi
        L->>I: Mulai login perangkat
        P->>I: Setujui dari browser
        I-->>L: Token perangkat setelah polling
    end
    L->>S: GET /me
    S-->>L: Status dan Support
    L-->>P: Beranda dengan profil terakhir yang diizinkan
    opt Belum ada identitas game
        P->>L: Pilih identitas game di Pengaturan
    end
    L->>M: Validasi sesi resmi dan akses Java
    M-->>L: Profil dan sesi game
    L->>S: GET /public/servers/kazoku
    L->>S: GET /servers/kazoku/active-release
    L->>S: GET /releases/{id}/manifest
    L->>L: Verifikasi tanda tangan dan hitung selisih
    opt Perlu memasang, memperbarui atau memperbaiki
        L-->>P: Tampilkan ukuran dan versi tujuan
        P->>L: Pasang, Perbarui atau Perbaiki
        L->>S: POST /releases/{id}/download-links
        L->>F: Ambil berkas yang diperlukan
        L-->>P: Progres di Unduhan
        L->>L: Cek hash lalu aktifkan versi lengkap
    end
    P->>L: Main
    opt Profil kustom
        L->>S: GET /me
        S-->>L: Konfirmasi Support aktif
    end
    L->>G: Jalankan instance dan hubungkan ke server
    G->>G: Verifikasi sesi, UUID, whitelist dan kompatibilitas
    alt Diterima
        G-->>P: Masuk ke dunia Kazoku
    else Profil kustom gagal
        G-->>P: Alasan penolakan game
        L-->>P: Pilihan kembali ke profil resmi
    end
```

Jika login resmi gagal, berhenti sebelum mencoba koneksi publik. Untuk masalah whitelist, arahkan ke staf. Untuk konflik instalasi, periksa berkas yang gagal dan pertahankan versi yang sudah lengkap. Bila hak kustom belum terkonfirmasi, ikuti alur E. [Tindakan di Beranda](04A-REFERENSI-MODRINTH.md#beranda-dan-unduhan) · [Launcher](04-ZOKULAUNCHER.md) · [Server](08-SERVER-MODPACK.md)

## C. Staf mengubah whitelist

```mermaid
sequenceDiagram
    actor A as Staf
    participant U as Panel atau CLI
    participant S as ZokuService
    participant D as PostgreSQL
    participant N as Adapter NeoForge
    A->>U: Pilih UUID dan tindakan
    U->>S: Baca daftar beserta ETag
    U->>S: PUT atau DELETE dengan versi daftar
    S->>S: Periksa izin, UUID dan revisi
    alt Versi berbeda
        S-->>U: 412 dan permintaan muat ulang
    else Perubahan sah
        S->>D: Transaksi daftar, revisi, pekerjaan dan audit
        D-->>S: Commit
        S-->>U: 202 dengan job_id
        U-->>A: Menunggu server
        N->>S: Ambil snapshot yang diinginkan
        S-->>N: Revisi dan daftar UUID
        N->>N: Terapkan dan baca balik
        N->>S: Konfirmasi revisi beserta hash
        S->>D: Perbarui status pekerjaan
        U->>S: GET /staff/jobs/{id}
        S-->>U: Status efektif
        U-->>A: Diterapkan atau perlu tindakan
    end
```

Jika server sedang mati, staf tetap dapat melihat pekerjaan tertunda. Jika permintaan tertimpa revisi berikutnya, tampilkan keadaan terakhir yang benar-benar berlaku. [CLI dan pekerja](05-ZOKUSERVICE.md)

## D. Publikasi modpack dan installer

```mermaid
flowchart TD
    A[Staf menyiapkan modpack] --> B[CI membangun dan menandatangani manifest]
    C[CI membangun installer per OS] --> D[Tanda tangan installer dan updater]
    B --> E[Unggah objek berversi]
    D --> E
    E --> F[ZokuService memvalidasi draf]
    F -->|Gagal| G[Catat berkas dan penyebab]
    F -->|Lulus| H[Promosi ke candidate]
    H --> I{Jenis rilis}
    I -->|Modpack| J[Snapshot dunia dan uji join]
    I -->|Launcher| K[Instalasi bersih dan uji pembaruan]
    J --> L{Bukti cocok dengan artefak?}
    K --> L
    L -->|Belum| G
    L -->|Ya| M[Promosikan artefak yang sama ke stable]
    M --> N[Website dan launcher membaca kanal baru]
    M --> O[Pekerja mengirim notifikasi Discord]
```

Jika modpack baru memerlukan versi minimum launcher baru, terbitkan launcher lebih dahulu dan pastikan pembaruan berfungsi. Alihkan modpack sesudah server game siap. Jika pengiriman Discord gagal, ulangi hanya pekerjaan notifikasi. [Deployment](11-DEPLOYMENT.md)

## E. Hak Support

1. Admin memilih ZokuAccount dan mencatat keputusan pada panel. Rencana transaksi masih ditunda.
2. Go memvalidasi izin dan masa berlaku, menulis hak serta audit, kemudian mengembalikan hasil. Penerapan publik mengikuti [batas produk](MAIN.md).
3. Launcher menyegarkan `GET /me` ketika login, kembali ke layar Profil atau sebelum menjalankan profil kustom. Status aktif memungkinkan pemilihan mod tambahan.
4. Jika status tidak lagi aktif, usulan awal mempertahankan berkas lokal dan mengarahkan pemain ke profil resmi. Jika API gagal, tampilkan pilihan coba lagi. [Siklus hak akses](07-DATA-AKSES.md)

---

Sebelumnya — [Server Minecraft dan modpack](08-SERVER-MODPACK.md)  
Selanjutnya — [Rencana pengujian](10-PENGUJIAN.md)
