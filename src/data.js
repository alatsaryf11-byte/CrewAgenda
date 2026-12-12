export const CATEGORIES = ['Workshop', 'Meetup', 'Bakti Sosial', 'Olahraga']
export const STATUSES = ['Akan Datang', 'Selesai']

/** Warna & kelas aksen konsisten per kategori, dipakai di kartu, pill, dan grafik. */
export const CATEGORY_META = {
  Workshop: { slug: 'workshop', color: '#2563eb' },
  Meetup: { slug: 'meetup', color: '#7c3aed' },
  'Bakti Sosial': { slug: 'baksos', color: '#059669' },
  Olahraga: { slug: 'olahraga', color: '#ea580c' },
}
const CATEGORY_FALLBACK = { slug: 'default', color: '#4f46e5' }

export const categoryMeta = kategori => CATEGORY_META[kategori] || CATEGORY_FALLBACK
export const categoryClass = kategori => `cat-${categoryMeta(kategori).slug}`

export const initialEvents = [
  {
    id: 'evt-1',
    judul: 'Kelas Dasar React & Tailwind untuk Pemula',
    kategori: 'Workshop',
    tanggal: '2026-12-18',
    waktu: '19:00 WIB',
    lokasi: 'Coworking Space Ruang Tengah, Surakarta',
    status: 'Akan Datang',
    deskripsi: 'Sesi praktik bersama membangun komponen React reusable dengan Tailwind CSS.',
  },
  {
    id: 'evt-2',
    judul: 'Kopi Darat Komunitas Frontend',
    kategori: 'Meetup',
    tanggal: '2026-12-13',
    waktu: '09:00 WIB',
    lokasi: 'Kafe Kopi Senja, Solo',
    status: 'Akan Datang',
    deskripsi: 'Ngobrol santai seputar karier, portofolio, dan proyek frontend antaranggota.',
  },
  {
    id: 'evt-3',
    judul: 'Senam Pagi Bersama Warga',
    kategori: 'Olahraga',
    tanggal: '2026-12-14',
    waktu: '06:30 WIB',
    lokasi: 'Lapangan Kelurahan Banjarsari, Surakarta',
    status: 'Akan Datang',
    deskripsi: 'Senam bersama untuk menjaga kebugaran dan mempererat keakraban komunitas.',
  },
  {
    id: 'evt-4',
    judul: 'Bakti Sosial Donor Darah',
    kategori: 'Bakti Sosial',
    tanggal: '2026-12-20',
    waktu: '08:00 WIB',
    lokasi: 'Balai Desa Ngemplak, Sleman',
    status: 'Akan Datang',
    deskripsi: 'Kolaborasi dengan PMI untuk kegiatan donor darah warga sekitar.',
  },
  {
    id: 'evt-5',
    judul: 'Workshop Fotografi Produk dengan Smartphone',
    kategori: 'Workshop',
    tanggal: '2026-12-27',
    waktu: '10:00 WIB',
    lokasi: 'Studio Lumen, Yogyakarta',
    status: 'Akan Datang',
    deskripsi: 'Belajar teknik dasar foto produk, pencahayaan, dan editing cepat.',
  },
  {
    id: 'evt-6',
    judul: 'Meetup Perkenalan Anggota Baru',
    kategori: 'Meetup',
    tanggal: '2026-11-29',
    waktu: '15:00 WIB',
    lokasi: 'Aula Komunitas Sukoharjo',
    status: 'Selesai',
    deskripsi: 'Sesi perkenalan anggota baru dan pembagian divisi kepengurusan.',
  },
]
