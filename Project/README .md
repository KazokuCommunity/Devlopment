# Kazoku Project

Draft dokumentasi produk untuk **Kazoku Website & ZokuPanel**, **ZokuLauncher**, dan **ZokuService**. Proyek ini menyediakan cara terkelola untuk bergabung ke server Minecraft Java Kazoku, sekaligus alat bagi staf untuk mengelola anggota dan rilis modpack.

## Produk

| Produk | Tanggung jawab |
|---|---|
| Kazoku Website | Informasi Kazoku, panduan pemain, dan unduhan ZokuLauncher. |
| ZokuPanel | Panel privat untuk staf mengelola member, modpack, dan layanan. |
| ZokuLauncher | Client pemain untuk akun Zoku, identitas Minecraft, dan profil modpack. |
| ZokuService | API, backend, database, dan CLI Windows/Linux sebagai sumber data utama. |

Website, Panel, dan Launcher berkomunikasi melalui API ZokuService. Client tidak mengakses database secara langsung.

## Dokumen proyek

- [Product brief](PRODUCT-BRIEF.md) — tujuan, pengguna, ruang lingkup, dan ukuran keberhasilan.
- [System overview](SYSTEM-OVERVIEW.md) — batas komponen, aliran data, dan prinsip arsitektur.
- [Flowcharts](FLOWCHART.md) — gambaran hubungan sistem dan alur pemain/staf.
- [Requirements](REQUIREMENTS.md) — kebutuhan dan batas kemampuan yang sudah disepakati.
- [Workflows](WORKFLOWS.md) — alur pemain, staf, rilis modpack, dan Support.
- [Roadmap](ROADMAP.md) — usulan tahapan MVP dan dependensi.
- [Decision log](DECISIONS.md) — keputusan, asumsi kerja, dan pertanyaan terbuka.

## Status

Semua dokumen ini masih berupa baseline draft. Label **Disepakati**, **Usulan**, dan **Terbuka** membedakan keputusan pengguna dari rekomendasi dan hal yang masih perlu ditentukan. Lihat [Decision log](DECISIONS.md) sebelum mengubah batas produk.
