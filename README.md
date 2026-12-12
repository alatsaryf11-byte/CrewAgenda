# CrewAgenda — Community Event Tracker

Aplikasi pencatat agenda kegiatan komunitas berbasis React. Pantau jadwal kegiatan yang biasanya tersebar di grup obrolan, cari kegiatan, lihat agenda terdekat, dan simpan data secara permanen di browser.

## Menjalankan project
Pastikan Node.js sudah terpasang. Buka folder ini, kemudian jalankan:

```bash
npm install
npm run dev
```

Buka alamat yang ditampilkan terminal, biasanya `http://localhost:5173`.

## Build production
```bash
npm run build
npm run preview
```

## Halaman
| Route | Isi |
|---|---|
| `/` | Sambutan, 3 kartu statistik (Total Kegiatan, Agenda Akan Datang, Kegiatan Selesai), grafik Chart.js per kategori, dan panel cuaca lokasi acara. |
| `/explore` | Pencarian judul, filter kategori & status, toggle **Urutkan Agenda Terdekat**, tombol reset, dan grid kartu kegiatan. |
| `/explore/:id` | Detail kegiatan (judul, tanggal, waktu, lokasi, kategori, status, deskripsi) atau pesan saat ID tidak ditemukan. |
| `/manage` | Form tambah/edit kegiatan (controlled + validasi) dan daftar pengelolaan dengan edit & hapus berkonfirmasi. |
| `/about` | Penjelasan tujuan aplikasi, fitur, dan stack yang digunakan. |
| `*` | Halaman 404 dengan tombol kembali ke Dashboard. |

## Fitur
- Dashboard dengan 3 kartu statistik dan grafik batang Chart.js jumlah kegiatan per kategori — angka dan grafik ikut berubah setelah data diperbarui.
- Daftar dinamis dirender dengan `map()` dan ID stabil sebagai `key`.
- Pencarian judul/lokasi dan filter kategori/status.
- **Fitur unik:** Urutkan Agenda Terdekat — kegiatan berstatus "Akan Datang" dengan tanggal paling dekat tampil di posisi teratas.
- Tambahan: tombol Reset Filter & Urutan dan badge hitung mundur otomatis ("Besok", "3 hari lagi", "Sudah lewat").
- CRUD lengkap dengan validasi input wajib dan konfirmasi hapus.
- Penyimpanan permanen via `localStorage` melalui custom hook `useLocalStorage`.
- Penanganan kondisi UI: daftar kosong, input invalid, serta status loading/error pada panel API.
- Panel API publik baca-saja tanpa API key (Open-Meteo) untuk perkiraan cuaca lokasi acara, diambil dengan `fetch()` di dalam `useEffect`.

## Model data
Setiap kegiatan (`event`) memiliki field: `id`, `judul`, `kategori`, `tanggal` (ISO `YYYY-MM-DD`), `waktu`, `lokasi`, `status` (`Akan Datang` / `Selesai`), dan `deskripsi` (opsional).

## Catatan
- Data contoh dapat diedit atau dihapus.
- Data tersimpan pada browser/perangkat ini, bukan server.
- Cuaca membutuhkan internet. Jika API gagal, fitur agenda lokal tetap berjalan.
