# System overview

**Status:** Draft arsitektur tingkat produk  
**Prinsip yang disepakati:** Website, ZokuPanel, dan ZokuLauncher memakai API ZokuService; tidak ada akses langsung dari client ke database.

## Gambaran komponen

```mermaid
flowchart LR
    Player[Pemain] --> Website[Kazoku Website]
    Player --> Launcher[ZokuLauncher]
    Staff[Staf] --> Panel[ZokuPanel]
    Website --> API[ZokuService API]
    Launcher --> API
    Panel --> API
    Operator[Operator] --> CLI[ZokuService CLI]
    CLI --> Core[ZokuService]
    API --> Core
    Core --> DB[(Database)]
    Core --> Storage[(Penyimpanan rilis modpack)]
```

Diagram ini menunjukkan batas tanggung jawab, bukan rancangan teknologi atau deployment final. Website dapat menggunakan endpoint publik yang disediakan ZokuService; panel dan launcher menggunakan endpoint terautentikasi sesuai haknya.

## Tanggung jawab komponen

| Komponen | Tanggung jawab |
|---|---|
| Kazoku Website | Informasi komunitas, panduan, pengumuman, dan unduhan launcher. Informasi dinamis diambil dari API bila diperlukan. |
| ZokuPanel | Antarmuka privat staf untuk member, whitelist, rilis modpack, versi launcher, hak Support, dan konfigurasi layanan yang diizinkan. |
| ZokuLauncher | Login ZokuAccount, konfigurasi identitas Minecraft, pengelolaan profil resmi/kustom, instalasi dan pembaruan file, serta peluncuran game. |
| ZokuService API | Memvalidasi client dan hak akses; menyediakan data yang diperlukan website, panel, dan launcher. |
| ZokuService CLI | Perintah administrasi dan operasional pada Windows/Linux. Daftar command belum ditentukan. |
| ZokuService core | Menjalankan aturan bisnis bersama untuk API dan CLI, serta mengelola akses ke database dan penyimpanan rilis. |
| Database | Menyimpan data akun, member, hak Support, konfigurasi, dan metadata rilis. Hanya ZokuService yang mengaksesnya. |
| Penyimpanan rilis | Menyimpan artefak modpack dan metadata file yang dibutuhkan Launcher. Teknologi dan retensi belum dipilih. |

## Batas kepercayaan dan identitas

- ZokuAccount adalah identitas untuk memakai layanan Kazoku.
- Identitas Minecraft ditautkan atau dipilih dalam ZokuLauncher; identitas tersebut berbeda dari ZokuAccount.
- Aplikasi desktop tidak seharusnya menyimpan kata sandi akun Microsoft. Gunakan alur sign-in Microsoft yang sesuai untuk aplikasi desktop. Dokumentasi Microsoft menyarankan Authorization Code dengan PKCE untuk aplikasi native dan memperingatkan agar aplikasi desktop tidak mengandalkan client secret yang dapat diekstrak. [Microsoft Learn: Authentication flow support in MSAL](https://learn.microsoft.com/en-us/entra/identity-platform/msal-authentication-flows), [Microsoft Learn: OAuth in Windows apps](https://learn.microsoft.com/en-us/windows/apps/develop/security/oauth2)
- Pada server Java yang tidak memverifikasi akun Minecraft, identitas offline tidak membuktikan kepemilikan nama; UUID offline terkait dengan nama yang digunakan. Maka akses server, whitelist, dan data pemain tidak boleh mengandalkan validasi ZokuAccount di Launcher saja. [Minecraft Wiki: server.properties](https://minecraft.wiki/w/Server.properties), [Minecraft Wiki: Server](https://minecraft.wiki/w/Server)
- Token API dan data staf tidak boleh ditanam sebagai rahasia bersama di dalam Launcher atau website publik.
- Operasi staf yang mengubah member, whitelist, rilis, atau hak Support sebaiknya dicatat dalam audit log. Ini adalah rekomendasi untuk ditinjau sebelum implementasi.

## Data yang dimiliki ZokuService

Model awal yang perlu dipertimbangkan:

- ZokuAccount dan status akun.
- Identitas Minecraft yang dikonfigurasi oleh pemilik akun.
- Status keanggotaan dan data whitelist.
- Hak Support, jenis paket, status, dan masa aktif.
- Metadata versi launcher dan rilis modpack.
- Daftar file tiap rilis, termasuk versi dan checksum untuk mendeteksi unduhan rusak atau perubahan file.
- Perubahan administratif dan catatan audit.

Ini adalah kelompok data konseptual, bukan skema database final.

## Profil modpack

- **Profil resmi** adalah profil terkelola yang ditentukan oleh rilis ZokuService.
- **Profil kustom** adalah profil tambahan untuk pemain Support. Profil ini mempertahankan mod dari profil resmi dan memungkinkan pemain menambahkan mod.
- Launcher dapat memeriksa dan memperbaiki file pada profil resmi. Karena file berada di perangkat pemain, produk tidak dapat menjanjikan bahwa pemain tidak akan mengubahnya di luar Launcher.
- Profil kustom tidak menjamin kompatibilitas. Server dapat menolak koneksi; UI harus mengarahkan pemain untuk mencoba profil resmi.

## Keputusan teknis yang belum dibuat

- Bahasa, framework, database, penyimpanan artefak, dan hosting.
- Sistem autentikasi ZokuAccount dan pemulihan akun.
- Cara server membuktikan bahwa pemain offline telah login ke ZokuAccount yang benar.
- Sistem operasi yang didukung ZokuLauncher.
- Cakupan dan kontrol keamanan fitur "System Control".
