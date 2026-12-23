# ARFANDIQA

Versi final website Ocean-Tech Editorial untuk GitHub Pages. Semua file yang perlu masuk repository ada di folder ini, termasuk `.github`. Tidak perlu framework, npm, atau layanan berbayar.

## Mulai dari sini

1. Baca [panduan upload GitHub Pages](PUBLISH-GITHUB-PAGES.md).
2. Taruh foto profil di `assets/photos/profile/`.
3. Taruh foto proyek/pengalaman ke folder yang sesuai dalam `assets/photos/`. Lihat [peta folder foto](PANDUAN-FOTO.md).
4. Commit dan push ke `main` atau `master`. GitHub Actions membaca folder foto, membangun situs, lalu menerbitkan pembaruan.

**Pengaturan satu kali di GitHub diperlukan:** Settings → Pages → Build and deployment → Source → GitHub Actions. Setelah itu, pembaruan lewat push akan otomatis diproses.

## Preview di komputer

Dari folder PORTOFIXED:

```bash
python3 scripts/preview.py
```

Buka http://localhost:4174. Setelah menaruh foto atau mengubah data, tunggu pesan `Content/photos updated`, lalu refresh browser. Hentikan dengan Ctrl+C. Untuk port lain: `python3 scripts/preview.py --port 4180`.

`index.html` juga bisa langsung dibuka. Jika baru mengedit data/foto, jalankan `python3 scripts/build.py` dulu agar file tampilan diperbarui. Browser tidak dapat membaca daftar folder foto sendiri; proses build lokal atau GitHub Actions yang melakukannya.

## File yang biasanya diedit

| Keperluan | File/folder |
| --- | --- |
| Identitas, pengantar, pendidikan, skill, tools, quote | `data/profile.json` |
| Proyek dan tiga featured projects | `data/projects.json` |
| Pengalaman kerja | `data/work.json` |
| Internship | `data/internship.json` |
| Organisasi | `data/organization.json` |
| Penghargaan | `data/awards.json` |
| Articles & Features | `data/articles.json` |
| Foto asli | `assets/photos/` |
| Salinan foto ringan (dibuat `scripts/optimize_photos.py`) | `assets/web/` |
| Foto diri di About dan gambar ROV pembuka | `assets/images/` |
| Warna, huruf, corak | `assets/css/referensi.css` |
| Ukuran, layout, animasi | `assets/css/style.css` |
| Struktur utama halaman | `index.html` |
| Interaksi website | `assets/js/site.js` |
| Otomatisasi GitHub Pages | `.github/workflows/pages.yml` |

**Jangan edit `assets/js/content.js` langsung.** File tersebut dibuat ulang dari `data/` saat build. Ganti `assets/documents/arfandiqa-cv.pdf` jika ingin memperbarui CV. File JSON menggunakan tanda petik dua, tanpa komentar atau koma terakhir.

Panduan lanjut: [edit konten dan tambah entri](PANDUAN-EDIT.md) · [foto dan caption](PANDUAN-FOTO.md) · [catatan sumber](SUMBER-DAN-VERIFIKASI.md).

## Isi final

- 13 proyek, dengan tepat tiga featured projects sesuai pilihan.
- 2 pengalaman kerja, 1 internship, 8 pengalaman organisasi, 5 penghargaan.
- Semua 29 nama dan detail entri sesuai CV, termasuk 42 butir tanggung jawab. Ringkasan ada di kartu; teks lengkap tampil di detail.
- Professional Summary, pendidikan, skills, dan semua tools yang diminta.
- S.T. berstatus masih berjalan, bukan gelar yang telah diperoleh.
- Lima link artikel asli, kutipan yang berganti setiap 15 detik, serta tanpa nomor telepon di halaman utama.
- Foto profil dan desain asli pada folder terpisah; galeri opsional untuk setiap entri. Folder kosong tidak memunculkan kotak kosong.
- Pencarian dan filter proyek, navigasi mobile, tab keyboard, dialog dengan Escape dan pengembalian fokus, animasi, reduced-motion, tekstur CSS tanpa ilustrasi.
- Tombol CV membuka `assets/documents/arfandiqa-cv.pdf`, yaitu PDF CV asli yang disediakan pemilik website.

## Pemeriksaan

```bash
python3 scripts/build.py --output _site
python3 scripts/check.py
python3 scripts/test_build.py
```

Pemeriksaan sumber awal CV (wajar berubah setelah lo sengaja memperbarui isi):

```bash
python3 scripts/audit_cv.py
```

`_site/` adalah hasil siap hosting. GitHub Actions hanya mengunggah hasil ini, bukan panduan, sumber data, atau skrip. Link aset relatif mendukung alamat `USERNAME.github.io` maupun `USERNAME.github.io/NAMA-REPO/`.

Font Red Hat tersimpan di `assets/fonts/`, jadi situs tidak bergantung pada Google Fonts. Website tetap dapat dibuka tanpa koneksi setelah file tersedia lokal, kecuali link artikel dan akun eksternal.
