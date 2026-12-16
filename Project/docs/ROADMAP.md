# Roadmap awal

Roadmap ini mengutamakan alur pemain yang utuh dan fondasi API. Urutan dapat berubah setelah target OS, autentikasi, dan model server diputuskan. Ini bukan komitmen tanggal.

## Tahap 0 — Putuskan kebijakan inti

**Hasil:** rancangan tidak bergantung pada asumsi tersembunyi.

- Tentukan cara membuat dan memulihkan ZokuAccount.
- Tentukan cara server memverifikasi akun offline terhadap identitas Kazoku.
- Pilih target sistem operasi ZokuLauncher.
- Tetapkan format metadata rilis modpack dan aturan profil resmi/kustom.
- Batasi cakupan awal fitur "System Control".

## Tahap 1 — Fondasi ZokuService

**Hasil:** ada satu sumber data dan rilis untuk satu server/modpack.

- Rancang model awal akun, identitas, member, whitelist, hak Support, dan rilis.
- Sediakan API untuk client serta CLI untuk operasi staf.
- Terbitkan satu rilis modpack NeoForge dengan versi dan daftar file yang eksplisit.
- Sediakan dasar pencatatan error dan perubahan administratif.

## Tahap 2 — Alur pemain pertama

**Hasil:** pemain dapat memasang profil resmi dan mencoba bergabung ke server.

- Bangun alur ZokuAccount di Launcher.
- Tambahkan pengaturan identitas Microsoft/offline sesuai keputusan autentikasi.
- Pasang, perbarui, dan perbaiki satu profil resmi.
- Luncurkan Minecraft Java Edition dengan versi NeoForge dari rilis.
- Buat Website dengan informasi dasar, panduan, serta unduhan launcher.

## Tahap 3 — Operasi staf

**Hasil:** staf mengelola fungsi inti tanpa mengubah database secara langsung.

- Bangun ZokuPanel privat untuk staf.
- Tambahkan pengelolaan member dan whitelist.
- Tambahkan pengelolaan rilis modpack dan versi launcher.
- Tambahkan hak peran dan audit log sebagai bagian rancangan akses staf.
- Lengkapi command CLI untuk operasi yang belum ada di Panel.

## Tahap 4 — Support dan profil kustom

**Hasil:** hak Support terhubung ke fitur Launcher tanpa mengubah profil resmi.

- Panel dapat mencatat persetujuan Support Lifetime atau bulanan.
- API menyediakan status hak Support kepada Launcher.
- Launcher membuat profil kustom yang mempertahankan mod resmi dan menerima mod tambahan.
- UI menjelaskan batas kompatibilitas dan jalur kembali ke profil resmi.
- Implementasikan pembayaran/perpanjangan hanya setelah alur bisnisnya diputuskan.

## Kandidat kriteria selesai MVP

- Akun dapat dibuat dan dipakai untuk masuk ke Launcher sesuai aturan yang ditetapkan.
- Launcher memperoleh data dari API ZokuService, bukan database.
- Satu rilis resmi dapat dipasang dan diperbarui.
- Staf dapat mengelola satu member dan satu rilis modpack melalui antarmuka yang disediakan.
- Kegagalan autentikasi, unduhan, atau peluncuran menunjukkan langkah pemulihan yang jelas.
- Risiko identitas pemain offline dan proses server join sudah ditangani atau secara eksplisit membatasi peluncuran.
