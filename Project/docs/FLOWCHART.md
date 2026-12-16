# Flowchart Kazoku Project

Flowchart ini menggambarkan rancangan produk saat ini. Bagian yang belum diputuskan tetap ditandai sebagai **Terbuka**.

## 1. Hubungan antar sistem

```mermaid
flowchart LR
    player[Pemain] --> website[Kazoku Website]
    player --> launcher[ZokuLauncher]
    staff[Staf] --> panel[ZokuPanel]
    staff --> cli[ZokuService CLI]

    website -->|informasi publik| api[ZokuService API]
    launcher -->|akun, hak, dan manifest| api
    panel -->|operasi staf| api
    cli --> core[ZokuService Core]
    api --> core

    core --> database[(Database)]
    core --> releases[(Penyimpanan rilis modpack)]
    launcher -->|pasang dan jalankan| game[Minecraft Java + NeoForge]
    game -->|koneksi| server[Server Kazoku]
    core -.->|integrasi whitelist: detail terbuka| server
```

**Prinsip:** Website, Panel, dan Launcher memakai API ZokuService. Database hanya diakses oleh ZokuService.

## 2. Alur pemain: dari membuka Launcher sampai bergabung

```mermaid
flowchart TD
    start([Mulai]) --> open[Buka ZokuLauncher]
    open --> account{Sudah punya ZokuAccount?}
    account -->|Belum| create[Buat ZokuAccount]
    create --> login[Masuk ke ZokuAccount]
    account -->|Sudah| login
    login --> accountOk{Login berhasil?}
    accountOk -->|Tidak| loginError[Tampilkan masalah login]
    loginError --> login
    accountOk -->|Ya| settings[Buka pengaturan identitas Minecraft]

    settings --> identity{Pilih jenis identitas}
    identity -->|Microsoft| ms[Sign in melalui Microsoft]
    identity -->|Offline| offline[Masukkan nama profil offline]
    ms --> service[Launcher meminta status akun, hak Support, dan manifest modpack dari API]
    offline --> identityNote[Identitas offline perlu validasi di sisi server]
    identityNote --> service

    service --> support{Hak Support aktif?}
    support -->|Tidak| official[Pilih profil resmi]
    support -->|Ya| profile{Pilih profil}
    profile -->|Resmi| official
    profile -->|Kustom| custom[Gunakan profil kustom dan tambahkan mod]
    custom --> install[Pasang atau perbarui profil]
    official --> install

    install --> installOk{Instalasi berhasil?}
    installOk -->|Tidak| repair[Tampilkan error dan pilihan perbaikan]
    repair --> install
    installOk -->|Ya| launch[Jalankan Minecraft Java dengan NeoForge]
    launch --> connect[Coba masuk ke server Kazoku]
    connect --> accepted{Server menerima koneksi?}
    accepted -->|Ya| playing([Berhasil bergabung])
    accepted -->|Tidak| customUsed{Sedang memakai profil kustom?}
    customUsed -->|Ya| fallback[Anjurkan beralih ke profil resmi]
    fallback --> official
    customUsed -->|Tidak| connectionError[Tampilkan bantuan koneksi atau whitelist]
```

Catatan: akun Zoku dan identitas Minecraft adalah dua identitas berbeda. Login ZokuAccount di Launcher belum dengan sendirinya membuktikan identitas pemain saat koneksi sampai ke server. Mekanisme verifikasi sisi server untuk pemain offline masih perlu diputuskan.

## 3. Alur staf: menerbitkan rilis modpack

```mermaid
flowchart TD
    start([Mulai]) --> staffLogin[Staf masuk ke ZokuPanel atau CLI]
    staffLogin --> permission{Akun staf punya izin?}
    permission -->|Tidak| denied[Tolak operasi dan catat percobaan]
    permission -->|Ya| prepare[Siapkan rilis modpack]
    prepare --> metadata[Isi versi Minecraft, NeoForge, daftar mod, dan file rilis]
    metadata --> validate[Validasi metadata dan file]
    validate --> test[Uji rilis]
    test --> passed{Lolos validasi dan uji?}
    passed -->|Tidak| fix[Perbaiki rilis]
    fix --> metadata
    passed -->|Ya| publish[Terbitkan melalui ZokuService]
    publish --> store[Simpan manifest dan file rilis]
    store --> available[Rilis tersedia melalui API]
    available --> update[Launcher memeriksa dan menawarkan pembaruan]
    update --> done([Pemain memasang rilis])
```

**Terbuka:** apakah publikasi memerlukan persetujuan staf kedua, bagaimana kanal rilis dibagi, dan bagaimana rollback dilakukan.

## 4. Alur hak Support

```mermaid
flowchart TD
    start([Pemain ingin Support]) --> choose[Pilih Lifetime atau Bulanan]
    choose --> submit[Kirim konfirmasi beserta ZokuAccount kepada admin]
    submit --> review[Admin memeriksa melalui ZokuPanel]
    review --> valid{Konfirmasi disetujui?}
    valid -->|Tidak| rejected[Admin menolak atau meminta informasi tambahan]
    valid -->|Ya| plan{Jenis hak}
    plan -->|Lifetime USD 20| lifetime[Aktif tanpa tanggal kedaluwarsa]
    plan -->|Bulanan USD 2| monthly[Aktif untuk periode yang dibayar]
    lifetime --> service[ZokuService mencatat hak pada ZokuAccount]
    monthly --> service
    service --> launcher[Launcher membaca status melalui API]
    launcher --> custom[Launcher membuka fitur profil mod kustom]
    monthly --> expiry{Periode berakhir?}
    expiry -->|Belum| monthly
    expiry -->|Ya| expired[Status Support tidak aktif]
    expired --> official[Profil resmi tetap tersedia]
```

Detail pembayaran dan perpanjangan paket bulanan ditunda. Perilaku setelah masa aktif berakhir masih perlu diputuskan; diagram menunjukkan usulan agar profil resmi tetap dapat dipakai.

## 5. Alur staf: mengelola member dan whitelist

```mermaid
flowchart TD
    start([Mulai]) --> openPanel[Staf membuka ZokuPanel]
    openPanel --> auth{Staf terautentikasi dan berizin?}
    auth -->|Tidak| deny[Tolak akses]
    auth -->|Ya| select[Pilih ZokuAccount/member]
    select --> action{Pilih tindakan}
    action -->|Perbarui data member| member[Ubah status atau data member]
    action -->|Whitelist| whitelist[Tambah atau hapus akses whitelist]
    member --> api[Kirim perubahan ke API ZokuService]
    whitelist --> api
    api --> save[Simpan perubahan dan catat audit]
    save --> server[Sinkronkan ke integrasi server]
    server --> result[Tampilkan hasil kepada staf]
```

**Terbuka:** cara ZokuService menerapkan perubahan whitelist ke server dan bagaimana identitas offline dikaitkan ke ZokuAccount.
