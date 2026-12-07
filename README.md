# OOP RPG Workbench — Media Pembelajaran Interaktif PPLG Kelas X

Media pembelajaran interaktif berbasis web (HTML5, CSS3, ES6 JavaScript) berdasarkan **Modul Ajar Kurikulum Merdeka**: *Pengenalan dan Penerapan Konsep Pemrograman Berorientasi Objek (Proyek Sistem Karakter Gim RPG)*.

- **Satuan Pendidikan:** SMK Negeri 2 Surakarta — Program Keahlian PPLG
- **Fase / Kelas:** Fase E / Kelas X (Semester Genap 2026/2027)
- **Model Pembelajaran:** Project-Based Learning (PjBL) — 4 JP (180 Menit)
- **Penyusun Modul:** Varrel Ferryanto (NIM K3524069)
- **Dosen Pembimbing:** Dr. Aris Budianto, S.T., M.Eng.

## Fitur Utama
- **Mode Siswa & Mode Guru:** Mode Guru menampilkan panduan pengajaran per fase, kunci jawaban resmi (Lampiran B.1 & B.3), tombol contoh LKPD/Remedial, dan Refleksi Pendidik.
- **Mode Presentasi Proyektor (`P`) & Timer 4 JP (180 Menit):** Siap tayang di proyektor/Smart TV laboratorium.
- **8 Modul Interaktif:** Beranda & Pemantik + Diagnostik Awal, Konsep Dasar OOP + Blueprint Factory, Diagram UML Interaktif + 4 Pilar + Penguji Access Modifier, **Arena Simulator RPG OOP (Arjuna vs Srikandi)** dengan pelacak baris kode Java real-time, LKPD Proyek Mini + Kalkulator Rubrik KKTP, Asesmen Sumatif + Refleksi, Program Pengayaan + Lab Compiler Remedial (`Kendaraan.java` & `Motor.java`), dan Glosarium OOP.
- **Zero-Build & Offline-Ready:** Dapat dibuka langsung via klik ganda `index.html` maupun di-deploy ke *static hosting* mana pun tanpa proses *build*.

## Panduan Deploy Cepat

### Opsi 1 — Netlify Drop (Paling Cepat, Tanpa CLI/Git)
1. Buka https://app.netlify.com/drop
2. Tarik dan lepas (*drag & drop*) seluruh folder proyek ini (`f:\MBKM PATH\TP`).
3. Situs langsung aktif online dengan HTTPS dalam hitungan detik (`netlify.toml` sudah disiapkan).

### Opsi 2 — Vercel (Via GitHub atau CLI)
- **Via Web:** Push proyek ke GitHub, buka https://vercel.com/new → impor repositori → klik **Deploy** (tanpa perlu mengatur *Build Command*, `vercel.json` sudah disiapkan).
- **Via CLI:**
  ```bash
  npx vercel --prod
  ```

### Opsi 3 — GitHub Pages (Otomatis via GitHub Actions)
1. Buat repositori baru di GitHub, lalu hubungkan dan push:
   ```bash
   git remote add origin https://github.com/USERNAME/NAMA-REPO.git
   git push -u origin main
   ```
2. Masuk ke **Settings → Pages → Build and deployment → Source**, pilih **GitHub Actions**.
3. Workflow `.github/workflows/deploy-pages.yml` otomatis menayangkan situs Anda.
