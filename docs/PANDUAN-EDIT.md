# Edit konten tanpa membongkar layout

Semua teks detail ada di JSON terpisah dalam `data/`. Urutan dalam array menentukan urutan tampil, kecuali featured projects yang mengikuti `featuredOrder`.

## Perbedaan ringkasan dan detail

- `title`: nama lengkap. Bagian sebelum ` - ` atau `: ` tampil besar, sisanya jadi baris kedua. Kalau mau diatur sendiri, isi `name` dan `subtitle`.
- `summary`: ringkasan kartu utama.
- `paragraphs`: array paragraf lengkap dalam detail dan CV publik.
- `bullets`: array semua tanggung jawab atau poin kontribusi dalam detail dan CV publik.
- `date`: tanggal tampilan, misalnya `01/2026 - Present`.
- `org`: organisasi/perusahaan, digunakan pada pengalaman dan penghargaan.
- `location`: lokasi jika relevan.
- `id`: identitas unik di seluruh file. Gunakan huruf kecil, angka, dan tanda hubung.
- `photoFolder`: folder foto dari root situs, harus dalam `assets/photos/`.

## Proyek tim atau proyek sendiri

Setiap proyek dan penghargaan punya tiga isian supaya jelas siapa yang mengerjakan:

- `by`: `team`, `individual`, atau `course`. Isian ini menentukan ikonnya.
- `byLabel`: tulisan yang tampil, misalnya `MARE VICTOR team`, `Group project`, atau `Individual project`.
- `role`: peran lo, misalnya `Team Captain`. Wajib diisi kalau `by` adalah `team`; build akan berhenti kalau kosong.
- `course`: nama mata kuliah. Wajib diisi kalau `by` adalah `course`. Semua proyek mata kuliah di situs ini adalah proyek akhir mata kuliahnya. Untuk yang berkelompok, tulis `Group final course project` di `byLabel` dan peran lo di `role`.

## Tambah proyek

Salin satu objek dalam `data/projects.json`, tempel sebelum kurung siku terakhir, lalu ganti semua kontennya. Contoh:

```json
{
  "id": "nama-proyek-baru",
  "title": "Nama lengkap proyek baru",
  "date": "11/2026 - Present",
  "category": "Embedded systems",
  "by": "team",
  "byLabel": "Team project",
  "role": "Team Leader",
  "summary": "Ringkasan yang menjelaskan tujuan proyek.",
  "paragraphs": [
    "Penjelasan lengkap tentang proyek, tujuan, lingkup, dan kontribusi.",
    "Paragraf tambahan tentang metode, teknologi, dan hasil jika tersedia."
  ],
  "bullets": [
    "Kontribusi atau tanggung jawab pertama.",
    "Kontribusi atau tanggung jawab kedua."
  ],
  "photoFolder": "assets/photos/projects/nama-proyek-baru",
  "featured": false,
  "featuredOrder": 0,
  "tags": ["Arduino", "Python"]
}
```

Buat folder foto sesuai `photoFolder`. Build juga dapat membuat folder baru ini secara otomatis. Jumlah proyek dan opsi filter mengikuti data secara otomatis.

## Ganti featured projects

Tetapkan `featured: true` pada tepat tiga proyek. Isi `featuredOrder` dengan 1, 2, dan 3. Proyek lain memakai `false` dan 0. Tiga proyek ini tampil besar dengan dua foto. Pilih fotonya lewat `featurePhotos`, misalnya `["01.jpeg", "02.png"]` (foto pertama yang besar). Kalau proyeknya tidak punya foto, isi `pipeline` dengan pasangan langkah dan keterangan, serta `pipelineCaption` untuk tulisan di bawah diagramnya. Build memberi pesan kesalahan jika jumlah featured bukan tiga, supaya pilihan desain tidak berubah tanpa sengaja.

## Tambah kerja, internship, organisasi, atau penghargaan

Salin objek pada file kategori yang sesuai. Ganti `id`, `title`, `org`, `date`, `summary`, `paragraphs`, `bullets`, dan `photoFolder`. Tidak perlu `category`, `featured`, `featuredOrder`, atau `tags` untuk entri selain proyek. Jumlah tab ikut berubah otomatis. Kartu pengalaman hanya memakai kalimat pertama `summary`; sisanya terbaca saat dibuka.

Penghargaan tampil sesuai urutan di `data/awards.json`, dan dua yang pertama tampil besar. Isian tambahannya: `result` (kata besar seperti `Gold` atau `21st`), `heading` (judul saat dibuka), `event` (nama acara), `work` (daftar bagian yang lo kerjakan), serta `by`, `byLabel`, dan `role` seperti proyek. `cover` berisi nama file foto yang mau ditaruh paling depan.

## Tambah artikel

Pada `data/articles.json`, salin entri dan gunakan `id` unik, judul asli, penerbit, `description` singkat, `url` HTTPS asli, serta `photoFolder`. `date` opsional. `kind` bisa `Feature` atau `Article by Arfandi Qurrataain` jika memang tulisan sendiri. Tidak perlu menambahkan `paragraphs` atau `bullets` untuk artikel; kartu membuka situs sumber langsung.

## Profil dan pendidikan

Edit `data/profile.json`. Semua skill dalam `skills` tetap tampil. Skill yang bukan ROS/Python/C/C++ masuk kelompok People & process; ubah `isTechnical` dalam `assets/js/site.js` jika ingin menambah disiplin teknis baru. `tools` berdiri sendiri. Pendidikan tetap memakai S.T. dengan status in progress sampai lo secara sengaja memperbaruinya setelah lulus.

`heroTitle` adalah array baris judul pembuka. `introduction` adalah perkenalan di pembuka, `summary` tampil di bagian About dan boleh berisi beberapa paragraf, `range` adalah enam bidang pengalaman di bawahnya (setiap `entries` berisi `id` entri dan tulisan tautannya), `focus` adalah urutan bidang fokus, dan `currentWork` adalah baris Current exploration beserta spesifikasinya.

`quotes` berisi semua kutipan sesuai urutan tampil. Kutipan berganti sendiri setiap 15 detik; waktunya diatur lewat `QUOTE_TIME` di `assets/js/site.js`. Tulis kutipan tanpa tanda petik.

`portrait` menunjuk foto diri di About, yaitu file dengan latar transparan di `assets/images/`. Kalau baris `portrait` dihapus, halaman memakai foto pertama di `assets/photos/profile/`. Gambar ROV di pembuka adalah `assets/images/rov-pemaloe.webp`.

## Tampilan

Warna, huruf, dan corak ada di `assets/css/referensi.css` (Referensi visual arfandiqa 6.4, tema gelap). Tata letak halaman ada di `assets/css/style.css`. Animasinya CSS dan JavaScript biasa tanpa pustaka tambahan, dan mati sendiri untuk pengunjung yang memilih gerak minimal di perangkatnya. Setelah mengubah CSS atau JS, naikkan angka `?v=` di `index.html` supaya pengunjung lama tidak memakai versi simpanan.

## Setelah mengedit

Preview: `python3 scripts/preview.py`. Untuk build saja: `python3 scripts/build.py`. Untuk siap deploy: `python3 scripts/build.py --output _site`.

Jangan mengedit `assets/js/content.js` langsung karena akan tertimpa build. Untuk memperbarui CV, ganti `assets/documents/arfandiqa-cv.pdf` dengan PDF baru menggunakan nama file yang sama. Perubahan tetap harus di-commit dan push agar versi GitHub Pages berubah.

## Sosmed dan pesan anonim

Edit `socials` dalam `data/profile.json` untuk menambah atau mengganti akun. Setiap entri berisi `name`, `handle`, dan `url` HTTPS. Empat akun awal: TikTok, Instagram, X, dan YouTube. `anonymousMessage` berisi `label` dan `url` NGL, ditampilkan sebagai tombol terpisah. Semua tautan membuka tab baru.
