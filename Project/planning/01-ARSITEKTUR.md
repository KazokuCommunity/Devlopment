# 01 · Arsitektur dan pilihan teknologi

[Kembali ke MAIN](MAIN.md)

**Pilih satu aplikasi Go modular sebagai pusat Kazoku.** Pada skala satu komunitas, satu server dan satu modpack awal, transaksi keanggotaan, hak dan publikasi lebih mudah dijaga konsistensinya dalam satu aplikasi. Jalankan API dan pekerja latar sebagai dua proses dari kode yang sama. Keduanya berbagi model data dan bisa ditambah kapasitasnya secara terpisah.

## Peta hubungan

```mermaid
flowchart LR
    subgraph Web["1. Website dan Panel"]
        W[Website publik]
        P[ZokuPanel staf]
    end
    subgraph Desktop["2. ZokuLauncher"]
        UI[Svelte] -->|IPC terbatas| R[Rust dan Tauri]
    end
    subgraph Service["3. ZokuService"]
        CLI[CLI Go] --> API[REST API Go]
        API --> Core[Aturan bisnis]
        Core --> DB[(PostgreSQL Kazoku)]
        Job[Pekerja latar] --> DB
    end
    W -->|HTTPS| API
    P -->|HTTPS| API
    R -->|HTTPS| API
    API <-->|OIDC| ID[Logto]
    R -->|Via browser| ID
    R --> MS[Microsoft dan Minecraft]
    R -->|URL dari API| Files[Penyimpanan rilis]
    Job --> Files
    Job --> DC[Discord]
    R --> Game[Minecraft Java dan NeoForge]
    Game --> MC[Server Kazoku]
    MC -->|Adapter server dan mTLS| API
```

Garis menggambarkan pemanggil dan penerima. Caddy mengarahkan permintaan web ke API berdasarkan host. Hanya ZokuService yang membaca dan menulis tabel bisnis. Database identitas milik Logto terpisah. Proses game memiliki dunia dan progres pemain. [Urutan pesan](09-ALUR-INTEGRASI.md)

## Pilihan teknologi

| Bagian | Pilihan | Alasan dan konsekuensi |
|---|---|---|
| Website | Pertahankan HTML, CSS dan WebP saat ini. Tambah TypeScript dengan Vite ketika API tersedia | Konten utama bisa dibaca meski jaringan API terganggu. Hasil build berupa berkas statis. [Vite](https://vite.dev/guide/static-deploy) |
| Panel dan UI desktop | Svelte 5, TypeScript ketat, Vite | Form, navigasi dan status unduhan perlu interaksi. Bagikan komponen kecil dan tipe, pisahkan aturan akses dan tema. [Svelte](https://svelte.dev/docs/svelte/overview) |
| Perangkat kerja frontend | Bun Workspaces dan satu `bun.lock` | Pasang dependensi ketiga antarmuka dari root. Jalankan skrip Vite per aplikasi agar perubahan pada satu antarmuka cukup dibangun di aplikasi tersebut. [Bun Workspaces](https://bun.com/docs/pm/workspaces) |
| Desktop | Rust stable, Tauri 2, Tokio, reqwest dengan TLS, Serde, penyimpanan rahasia OS | Rust mengelola berkas dan proses game. WebView bawaan mengurangi kebutuhan membundel mesin browser. Perbedaan WebView2 dan WebKitGTK perlu diuji di masing-masing OS. [Prasyarat Tauri](https://v2.tauri.app/start/prerequisites/) |
| Pengembangan Rust | Blaze dari Indexable untuk kompilasi inkremental, CodeLLDB atau Visual Studio Windows Debugger untuk breakpoint | Blaze menggunakan kembali hasil kompilasi yang masih berlaku. Rust stable dan Cargo menjadi pembanding kompatibilitas serta jalur cadangan untuk Tauri. [Blaze](https://github.com/indexable-inc/blaze) · [Debugging Tauri](https://v2.tauri.app/develop/debug/vscode/) |
| Backend dan CLI | Go dengan `net/http`, `slog`, `context`, Cobra untuk CLI | Satu modul untuk API, pekerja, klien CLI dan migrasi. Build biner native di Windows dan Linux. Pisahkan peran operator dari proses layanan. [Go HTTP](https://pkg.go.dev/net/http) |
| Data | PostgreSQL 17, pgx v5, sqlc, migrasi SQL dengan Goose | Batas unik, transaksi serta kunci baris melindungi keputusan simultan. Gunakan antrean tabel outbox sampai ada bukti beban yang menuntut broker. [Dukungan PostgreSQL](https://www.postgresql.org/support/versioning/) |
| Akun | Logto OSS, OpenID Connect, penyedia email untuk verifikasi dan pemulihan | Logto mengelola kredensial dan sesi identitas. Go tetap menentukan hak Kazoku. Host Logto dan basis data identitas perlu dipelihara serta dicadangkan. [Deployment Logto](https://docs.logto.io/logto-oss/deployment-and-configuration) |
| Kontrak | REST JSON melalui HTTPS, OpenAPI 3.1, JSON Schema untuk manifest | Dokumentasikan bentuk data sebelum frontend dan backend berpisah. Klien desktop lama perlu tetap dikenali saat rollout. [OpenAPI](https://spec.openapis.org/oas/v3.1.0.html) |
| Minecraft | Java, NeoForge, Gradle Wrapper untuk adapter khusus server | Mengikuti API native game. Bangun adapter untuk pasangan Minecraft dan loader yang dipilih modpack. [NeoForge](https://docs.neoforged.net/docs/gettingstarted/) |
| Distribusi | Amazon S3 dengan objek berversi, URL sementara, SHA-256, tanda tangan manifest Ed25519, updater Tauri | Berkas besar diunduh langsung. Layanan menentukan versi yang boleh diperoleh. Pisahkan kunci metadata modpack dan updater. [URL bertanda tangan](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html) |
| Operasi | Linux, Caddy, Docker Compose, systemd untuk game, GitHub Actions dan GHCR | Satu host aplikasi dan satu host game terpisah pada produksi awal. Gunakan PostgreSQL terkelola dengan pemulihan titik waktu. Konsekuensinya, host aplikasi tunggal masih menjadi titik kegagalan. [Docker Compose](https://docs.docker.com/compose/how-tos/production/) |
| Pemantauan | Log JSON, Prometheus, Grafana dan Alertmanager | Hubungkan permintaan melalui `request_id`, pekerjaan melalui `job_id`. Simpan metrik tanpa identitas pemain. [Operasi](12-OPERASI.md) |

## Tata letak kode yang direncanakan

Gunakan [draf website](../draf/kazoku-website/index.html) sebagai dasar aplikasi `kazoku-website/` saat memulai F1. Buat direktori berikut sesuai tahap, relatif terhadap root proyek.

```text
Project/
  planning/                      rencana dan panduan ini
  package.json                   daftar workspace frontend
  .bun-version                   versi Bun untuk pengembangan dan CI
  bun.lock                       versi dependensi seluruh workspace
  kazoku-website/                landing page dan aset dari draf
  zoku-panel/                    aplikasi staf
  zoku-launcher/
    src/                         tampilan Svelte
    src-tauri/                   Rust, konfigurasi izin dan installer
  zoku-service/
    cmd/                         zokuservice, zoku, migrator
    internal/                    domain, HTTP, repositori, pekerja
    db/                          migrations, queries, sqlc
    integrations/neoforge/       adapter Java khusus server
  contracts/                     openapi.yaml, manifest.schema.json, contoh
  packages/                      tipe API web dan komponen UI yang benar-benar dipakai bersama
  ops/                           Compose, Caddy, prosedur build dan unit systemd
```

Di workspace ini root Git berada satu tingkat di atas `Project/`. Saat memakai GitHub Actions, taruh workflow di `.github/workflows/` pada root Git dan set direktori kerja job ke `Project/`. Jika folder kelak menjadi repositori tersendiri, hapus awalan itu. [Panduan environment GitHub](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)

## Batas tanggung jawab

- UI menyatakan niat pengguna dan menampilkan hasil. API memeriksa identitas, izin, konflik dan versi setiap kali ada perubahan. Pekerja mengirim efek samping setelah transaksi berhasil.
- Klien desktop menyimpan profil kustom dan preferensi secara lokal. Rahasia Microsoft, kunci tanda tangan privat, dan kredensial database berada di pemiliknya masing-masing. [Data dan akses](07-DATA-AKSES.md)
- Nomor versi website, API, launcher, modpack, adapter, NeoForge dan Minecraft terpisah. Catat kombinasi yang telah diuji dalam satu catatan rilis. Kanal awal adalah `candidate` untuk penguji dan `stable` untuk publik. [Deployment](11-DEPLOYMENT.md)
- Kunci versi konkret saat F0 di `go.mod`, `go.sum`, `rust-toolchain.toml`, `Cargo.lock`, `.bun-version`, `bun.lock`, Gradle Wrapper dan digest image. Saat upgrade, uji matriks ulang. [Riwayat Go](https://go.dev/doc/devel/release) · [Lockfile Bun](https://bun.com/docs/pm/lockfile)

---

Selanjutnya — [Tahap kerja dan persiapan lokal](02-TAHAP-KERJA.md)
