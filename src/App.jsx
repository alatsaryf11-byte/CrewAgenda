import React from "react";
import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowDownWideNarrow, ArrowLeft, ArrowRight, CalendarCheck, CalendarDays, Check,
  CheckCircle2, Clock3, CloudSun, Compass, Droplets, Edit3, FilterX, Info,
  LayoutDashboard, MapPin, Plus, Search, SearchX, Sparkles, Timer, Trash2, Users, Wind,
} from 'lucide-react'
import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js'
import { CATEGORIES, STATUSES, initialEvents, categoryClass, categoryMeta } from './data'
import { useLocalStorage } from './hooks'
import { getWeatherForLocation } from './weather'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/manage', label: 'Kelola', icon: Edit3 },
  { to: '/about', label: 'About', icon: Info },
]

const todayISO = () => {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}
const formatDate = value => value
  ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${value}T00:00:00`))
  : 'Tanggal belum ditentukan'
const daysUntil = value => Math.ceil((new Date(`${value}T00:00:00`) - new Date(`${todayISO()}T00:00:00`)) / 86400000)
const isUpcoming = event => event.status === 'Akan Datang' && event.tanggal >= todayISO()
const countdownLabel = value => {
  const diff = daysUntil(value)
  if (diff < 0) return 'Sudah lewat'
  if (diff === 0) return 'Hari ini'
  if (diff === 1) return 'Besok'
  return `${diff} hari lagi`
}

function App() {
  const [events, setEvents] = useLocalStorage('crewagenda-events-v1', initialEvents)
  const { pathname } = useLocation()

  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  const addEvent = event => setEvents(items => [event, ...items])
  const updateEvent = event => setEvents(items => items.map(item => item.id === event.id ? event : item))
  const deleteEvent = id => setEvents(items => items.filter(item => item.id !== id))

  return <div className="app-shell">
    <header className="site-header">
      <div className="container-shell header-bar">
        <Link to="/" className="brand">
          <span className="brand-mark"><CalendarCheck size={19} /></span>
          <span className="brand-text">Crew<span>Agenda</span></span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) =>
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}>
              <Icon size={16} />{label}
            </NavLink>)}
        </nav>
        <Link to="/manage" className="btn-primary hidden md:inline-flex"><Plus size={16} />Tambah kegiatan</Link>
      </div>
    </header>

    <main className="container-shell app-main">
      <Routes>
        <Route path="/" element={<Dashboard events={events} />} />
        <Route path="/explore" element={<Explore events={events} />} />
        <Route path="/explore/:id" element={<Detail events={events} />} />
        <Route path="/manage" element={<Manage events={events} onAdd={addEvent} onUpdate={updateEvent} onDelete={deleteEvent} />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>

    <footer className="border-t border-slate-200 bg-white/70">
      <div className="container-shell flex flex-col gap-2 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} CrewAgenda. Agenda rapi, komunitas aktif.</p>
        <p className="flex items-center gap-1.5"><Sparkles size={13} className="text-indigo-500" /> Dibuat untuk pengurus komunitas</p>
      </div>
    </footer>

    <MobileTabBar />
  </div>
}

function MobileTabBar() {
  const { pathname } = useLocation()
  const isActive = to => to === '/' ? pathname === '/' : pathname.startsWith(to)
  const Tab = ({ to, label, icon: Icon }) =>
    <Link to={to} className={`tab-item ${isActive(to) ? 'tab-item-active' : ''}`}>
      <span className="tab-icon"><Icon size={19} /></span>{label}
    </Link>
  return <nav className="tabbar md:hidden" aria-label="Navigasi utama">
    <div className="container-shell tabbar-inner">
      {NAV_ITEMS.slice(0, 2).map(item => <Tab key={item.to} {...item} />)}
      <Link to="/manage" className="tab-fab" aria-label="Tambah kegiatan"><Plus size={22} /></Link>
      {NAV_ITEMS.slice(2).map(item => <Tab key={item.to} {...item} />)}
    </div>
  </nav>
}

function PageHeading({ eyebrow, title, description, action }) {
  return <div className="rise mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0">
      <p className="eyebrow"><Sparkles size={11} />{eyebrow}</p>
      <h1 className="page-title mt-2">{title}</h1>
      <p className="page-lead">{description}</p>
    </div>
    {action}
  </div>
}

function Dashboard({ events }) {
  const total = events.length
  const upcoming = events.filter(isUpcoming).length
  const completed = events.filter(e => e.status === 'Selesai').length
  const chartData = {
    labels: CATEGORIES,
    datasets: [{
      label: 'Jumlah kegiatan',
      data: CATEGORIES.map(c => events.filter(e => e.kategori === c).length),
      backgroundColor: CATEGORIES.map(c => categoryMeta(c).color),
      borderRadius: 10,
      borderSkipped: false,
      maxBarThickness: 46,
      barPercentage: .72,
    }],
  }
  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0b1220', padding: 12, displayColors: false, cornerRadius: 10,
        titleFont: { family: 'Plus Jakarta Sans', weight: '700', size: 12 },
        bodyFont: { family: 'Plus Jakarta Sans', size: 12 },
      },
    },
    scales: {
      x: { grid: { display: false }, border: { display: false }, ticks: { color: '#64748b', font: { family: 'Plus Jakarta Sans', size: 11 } } },
      y: { beginAtZero: true, border: { display: false }, ticks: { precision: 0, color: '#94a3b8', font: { family: 'Plus Jakarta Sans', size: 11 } }, grid: { color: '#eef2f8' } },
    },
  }
  const nextEvent = events.filter(isUpcoming).sort((a, b) => a.tanggal.localeCompare(b.tanggal))[0]

  return <>
    <PageHeading
      eyebrow="COMMUNITY OVERVIEW"
      title="Agenda komunitas."
      description="Pantau kegiatan, lihat agenda terdekat, dan pastikan tidak ada momen komunitas yang terlewat."
      action={<Link to="/manage" className="btn-primary hidden sm:inline-flex"><Plus size={17} />Tambah kegiatan</Link>}
    />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <StatCard index={0} icon={<CalendarDays size={19} />} label="Total Kegiatan" value={total} note="Seluruh agenda yang tercatat" tone="brand" />
      <StatCard index={1} icon={<Clock3 size={19} />} label="Agenda Akan Datang" value={upcoming} note="Agenda yang belum berlangsung" tone="sky" />
      <StatCard index={2} icon={<CheckCircle2 size={19} />} label="Kegiatan Selesai" value={completed} note="Kegiatan berstatus selesai" tone="green" />
    </div>

    <div className="mt-5 grid gap-5 lg:grid-cols-12">
      <section className="panel rise lg:col-span-7" style={{ '--i': 3 }}>
        <div className="panel-heading">
          <div>
            <h2 className="section-title">Kegiatan per kategori</h2>
            <p className="section-subtitle">Jumlah agenda dalam setiap kategori komunitas.</p>
          </div>
          <span className="soft-chip">Overview</span>
        </div>
        <div className="h-[260px] px-3 pb-4 pt-5 sm:px-5"><Bar data={chartData} options={chartOptions} /></div>
      </section>
      <WeatherCard event={nextEvent || events[0]} />
    </div>

    <section className="panel rise mt-5" style={{ '--i': 5 }}>
      <div className="panel-heading">
        <div>
          <h2 className="section-title">Agenda berikutnya</h2>
          <p className="section-subtitle">Kegiatan terdekat yang perlu kamu persiapkan.</p>
        </div>
        <Link to="/explore" className="text-link">Semua agenda <ArrowRight size={15} /></Link>
      </div>
      {nextEvent ? <div className={`flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between ${categoryClass(nextEvent.kategori)}`}>
        <div className="flex items-center gap-4">
          <span className="date-tile">
            <span>{new Date(`${nextEvent.tanggal}T00:00:00`).toLocaleDateString('id-ID', { day: '2-digit' })}</span>
            <small>{new Date(`${nextEvent.tanggal}T00:00:00`).toLocaleDateString('id-ID', { month: 'short' })}</small>
          </span>
          <div className="min-w-0">
            <Link to={`/explore/${nextEvent.id}`} className="font-bold text-slate-900 transition hover:text-indigo-700">{nextEvent.judul}</Link>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><MapPin size={13} />{nextEvent.lokasi}</p>
            <span className="category-pill mt-2">{nextEvent.kategori}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:pl-4"><CountdownBadge event={nextEvent} /><StatusBadge status={nextEvent.status} /></div>
      </div> : <EmptyState icon={<CalendarDays size={22} />} title="Belum ada agenda mendatang" description="Tambahkan kegiatan baru untuk mulai menyusun agenda komunitas." action={<Link to="/manage" className="btn-primary">Tambah kegiatan</Link>} />}
    </section>
  </>
}

function StatCard({ icon, label, value, note, tone, index }) {
  return <div className={`stat-card stat-${tone} rise`} style={{ '--i': index }}>
    <span className="stat-icon">{icon}</span>
    <p className="mt-4 text-[13px] font-semibold text-slate-500">{label}</p>
    <p className="stat-value">{value}</p>
    <p className="mt-2 text-[11.5px] text-slate-400">{note}</p>
    <span className="stat-glow" />
  </div>
}

function WeatherCard({ event }) {
  const location = event?.lokasi || ''
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!location) { setWeather(null); setError('Tambahkan kegiatan untuk melihat cuaca lokasi.'); return }
    let ignore = false
    setLoading(true); setError(''); setWeather(null)
    getWeatherForLocation(location)
      .then(data => { if (!ignore) setWeather(data) })
      .catch(err => { if (!ignore) setError(err.message || 'Cuaca belum dapat dimuat.') })
      .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
  }, [location])

  return <section className="weather-panel rise lg:col-span-5" style={{ '--i': 4 }}>
    <div className="relative z-10 flex items-start justify-between gap-4">
      <div>
        <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-indigo-200/80">Live weather</p>
        <h2 className="mt-2 text-xl font-bold text-white">Cuaca lokasi acara</h2>
        <p className="mt-1 text-[13px] text-indigo-100/80">{location || 'Pantau kondisi sebelum kegiatan'}</p>
      </div>
      <span className="weather-icon"><CloudSun size={26} /></span>
    </div>

    <div className="relative z-10 mt-7 min-h-[112px]">
      {loading ? <div className="space-y-3">
        <div className="skeleton h-14 w-40" />
        <div className="skeleton h-8 w-52" />
      </div>
        : error ? <div className="rounded-xl border border-white/15 bg-white/10 p-3.5 text-[13px] leading-6 text-indigo-50">{error}</div>
          : weather ? <>
            <div className="flex items-end gap-3">
              <span className="weather-temp">{Math.round(weather.temperature)}°</span>
              <span className="pb-2.5 text-[13px] text-indigo-100/80">Suhu saat ini</span>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="weather-stat"><Wind size={14} /> {weather.windSpeed} km/jam</span>
              {weather.humidity != null && <span className="weather-stat"><Droplets size={14} /> {Math.round(weather.humidity)}%</span>}
              <span className="weather-stat"><MapPin size={14} /> {weather.name}{weather.country ? `, ${weather.country}` : ''}</span>
            </div>
          </> : null}
    </div>

    <p className="relative z-10 mt-6 text-[10.5px] text-indigo-200/60">Sumber Open-Meteo · Lokasi mengikuti agenda terdekat.</p>
    <div className="weather-orb orb-one" /><div className="weather-orb orb-two" />
  </section>
}

function StatusBadge({ status }) {
  return <span className={`status-badge ${status === 'Selesai' ? 'status-done' : 'status-upcoming'}`}>
    {status === 'Selesai' ? <Check size={12} /> : <Clock3 size={12} />}{status}
  </span>
}
function CountdownBadge({ event }) {
  if (event.status !== 'Akan Datang') return null
  const diff = daysUntil(event.tanggal)
  const label = countdownLabel(event.tanggal)
  const tone = diff < 0 ? 'countdown-past' : diff <= 1 ? 'countdown-badge-hot' : ''
  return <span className={`countdown-badge ${tone}`}><Timer size={12} />{label}</span>
}

function Explore({ events }) {
  const [search, setSearch] = useState('')
  const [kategori, setKategori] = useState('Semua')
  const [status, setStatus] = useState('Semua Status')
  const [nearest, setNearest] = useState(true)

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim()
    const list = events.filter(e =>
      (!term || e.judul.toLowerCase().includes(term) || e.lokasi.toLowerCase().includes(term))
      && (kategori === 'Semua' || e.kategori === kategori)
      && (status === 'Semua Status' || e.status === status)
    )
    return list.sort((a, b) => {
      if (nearest) {
        const aFuture = isUpcoming(a), bFuture = isUpcoming(b)
        if (aFuture !== bFuture) return aFuture ? -1 : 1
        if (aFuture && bFuture) return a.tanggal.localeCompare(b.tanggal)
      }
      return a.tanggal.localeCompare(b.tanggal)
    })
  }, [events, search, kategori, status, nearest])

  const nearestUpcomingId = filtered.find(isUpcoming)?.id
  const hasFilters = Boolean(search) || kategori !== 'Semua' || status !== 'Semua Status' || !nearest
  const reset = () => { setSearch(''); setKategori('Semua'); setStatus('Semua Status'); setNearest(true) }

  return <>
    <PageHeading
      eyebrow="EVENT DIRECTORY"
      title="Explore kegiatan."
      description="Cari agenda komunitas, pilah berdasarkan kategori dan status, lalu temukan kegiatan yang paling dekat."
    />

    <section className="panel rise p-4 sm:p-5" style={{ '--i': 1 }}>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <label className="search-field"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari judul kegiatan atau lokasi..." /></label>
        <select className="select-field sm:w-44" value={status} onChange={e => setStatus(e.target.value)} aria-label="Filter status">
          <option>Semua Status</option>{STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="chip-scroll mt-3">
        <button className={`chip ${kategori === 'Semua' ? 'chip-active' : ''}`} onClick={() => setKategori('Semua')}>
          Semua<span className="chip-count">{events.length}</span>
        </button>
        {CATEGORIES.map(c => <button key={c} className={`chip ${categoryClass(c)} ${kategori === c ? 'chip-active' : ''}`} onClick={() => setKategori(c)}>
          <span className="chip-dot" />{c}<span className="chip-count">{events.filter(e => e.kategori === c).length}</span>
        </button>)}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <button onClick={() => setNearest(v => !v)} className={`sort-button ${nearest ? 'sort-button-active' : ''}`}>
          <ArrowDownWideNarrow size={16} />Urutkan agenda terdekat <span className="sort-state">{nearest ? 'Aktif' : 'Nonaktif'}</span>
        </button>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400">{filtered.length} kegiatan ditemukan</span>
          {hasFilters && <button onClick={reset} className="text-xs font-bold text-slate-500 transition hover:text-indigo-700">
            <FilterX size={14} className="mr-1 inline" />Reset filter & urutan
          </button>}
        </div>
      </div>
    </section>

    {filtered.length
      ? <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((event, index) => <EventCard key={event.id} event={event} index={index} isNearest={event.id === nearestUpcomingId} />)}
      </div>
      : <div className="panel rise mt-5" style={{ '--i': 2 }}>
        <EmptyState
          icon={<SearchX size={22} />}
          title="Tidak ada kegiatan yang cocok"
          description="Coba ubah kata kunci atau filter, atau tambahkan kegiatan baru ke agenda komunitas."
          action={<div className="flex flex-wrap justify-center gap-2"><button className="btn-secondary" onClick={reset}>Reset filter</button><Link to="/manage" className="btn-primary">Tambah kegiatan</Link></div>}
        />
      </div>}
  </>
}

function EventCard({ event, isNearest, index }) {
  return <article className={`event-card rise ${categoryClass(event.kategori)} ${isNearest ? 'event-card-nearest' : ''}`} style={{ '--i': Math.min(index, 8) }}>
    <div className="flex items-start justify-between gap-3">
      <span className="category-pill">{event.kategori}</span>
      {isNearest ? <span className="countdown-badge"><Sparkles size={12} />Paling dekat</span> : <CountdownBadge event={event} />}
    </div>
    <div className="mt-4">
      <h3 className="text-[17px] font-bold leading-snug tracking-tight text-slate-900">{event.judul}</h3>
      <p className="mt-2 flex items-start gap-1.5 text-[13px] text-slate-500"><MapPin size={14} className="mt-0.5 shrink-0" />{event.lokasi}</p>
    </div>
    <div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-50/80 p-3">
      <span className="date-tile date-tile-small">
        <span>{new Date(`${event.tanggal}T00:00:00`).toLocaleDateString('id-ID', { day: '2-digit' })}</span>
        <small>{new Date(`${event.tanggal}T00:00:00`).toLocaleDateString('id-ID', { month: 'short' })}</small>
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Tanggal & waktu</p>
        <p className="mt-0.5 truncate text-[13px] font-bold text-slate-800">{formatDate(event.tanggal)}</p>
        <p className="mt-0.5 text-xs text-slate-500">{event.waktu}</p>
      </div>
    </div>
    <div className="mt-4 flex items-center justify-between gap-2">
      <StatusBadge status={event.status} />
      <Link to={`/explore/${event.id}`} className="text-link">Detail <ArrowRight size={14} /></Link>
    </div>
  </article>
}

function Detail({ events }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const event = events.find(e => e.id === id)
  const nearestUpcomingId = events.filter(isUpcoming).sort((a, b) => a.tanggal.localeCompare(b.tanggal))[0]?.id

  if (!event) return <div className="panel rise">
    <EmptyState
      icon={<CalendarDays size={22} />}
      title="Kegiatan tidak ditemukan"
      description={`Tidak ada kegiatan dengan ID "${id}". Agenda mungkin sudah dihapus atau alamat yang dibuka tidak valid.`}
      action={<Link to="/explore" className="btn-primary">Kembali ke Explore</Link>}
    />
  </div>

  return <>
    <button onClick={() => navigate('/explore')} className="back-link"><ArrowLeft size={16} /> Kembali ke Explore</button>
    <div className={`rise mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${categoryClass(event.kategori)}`} style={{ '--i': 1 }}>
      <div className="detail-banner">
        <div className="relative z-10">
          <span className="detail-kicker">COMMUNITY EVENT</span>
          <h1 className="mt-3 max-w-2xl text-[26px] font-extrabold leading-tight tracking-tight text-white sm:text-3xl md:text-4xl">{event.judul}</h1>
          <p className="mt-3 flex items-center gap-2 text-[13px] text-indigo-100/85"><MapPin size={16} />{event.lokasi}</p>
        </div>
        <CalendarCheck className="detail-watermark" size={150} />
      </div>
      <div className="p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="category-pill">{event.kategori}</span>
          <StatusBadge status={event.status} />
          <CountdownBadge event={event} />
          {event.id === nearestUpcomingId && <span className="countdown-badge"><Sparkles size={12} />Paling dekat</span>}
        </div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <DetailItem label="Tanggal" value={formatDate(event.tanggal)} icon={<CalendarDays size={17} />} />
          <DetailItem label="Waktu" value={event.waktu} icon={<Clock3 size={17} />} />
          <DetailItem label="Lokasi" value={event.lokasi} icon={<MapPin size={17} />} />
          <DetailItem label="Kategori" value={event.kategori} icon={<Users size={17} />} />
        </div>
        <div className="mt-7 border-t border-slate-100 pt-6">
          <h2 className="font-bold text-slate-900">Deskripsi kegiatan</h2>
          <p className="mt-2 whitespace-pre-wrap text-[13.5px] leading-7 text-slate-600">{event.deskripsi || 'Belum ada deskripsi untuk kegiatan ini.'}</p>
        </div>
        <div className="mt-8 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row">
          <Link to={`/manage?edit=${event.id}`} className="btn-primary"><Edit3 size={16} />Edit kegiatan</Link>
          <Link to="/manage" className="btn-secondary">Kelola agenda</Link>
        </div>
      </div>
    </div>
  </>
}
function DetailItem({ label, value, icon }) {
  return <div className="detail-item">
    <div className="flex items-center gap-2 text-slate-400">{icon}<span className="text-[10.5px] font-extrabold uppercase tracking-wider">{label}</span></div>
    <p className="mt-3 text-[13.5px] font-bold text-slate-800">{value}</p>
  </div>
}

const blankForm = { judul: '', kategori: 'Workshop', tanggal: '', waktu: '', lokasi: '', status: 'Akan Datang', deskripsi: '' }

function Manage({ events, onAdd, onUpdate, onDelete }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const editId = searchParams.get('edit')
  const editing = events.find(e => e.id === editId)
  const [form, setForm] = useState(blankForm)
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (editing) setForm({ ...blankForm, ...editing })
    else setForm(blankForm)
    setErrors({})
    setNotice('')
  }, [editId, editing?.id])

  const change = (field, value) => {
    setForm(current => ({ ...current, [field]: value }))
    setErrors(current => ({ ...current, [field]: '' }))
    setNotice('')
  }
  const submit = event => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.judul.trim()) nextErrors.judul = 'Judul kegiatan wajib diisi.'
    if (!form.tanggal) nextErrors.tanggal = 'Tanggal kegiatan wajib diisi.'
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(form.tanggal)) nextErrors.tanggal = 'Format tanggal tidak valid.'
    if (!form.waktu.trim()) nextErrors.waktu = 'Waktu kegiatan wajib diisi.'
    if (!form.lokasi.trim()) nextErrors.lokasi = 'Lokasi kegiatan wajib diisi.'
    if (!form.kategori) nextErrors.kategori = 'Kategori wajib dipilih.'
    if (!form.status) nextErrors.status = 'Status wajib dipilih.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const item = {
      id: editing?.id || (globalThis.crypto?.randomUUID?.() ?? `evt-${Date.now()}`),
      judul: form.judul.trim(), kategori: form.kategori, tanggal: form.tanggal, waktu: form.waktu.trim(),
      lokasi: form.lokasi.trim(), status: form.status, deskripsi: form.deskripsi.trim(),
    }
    if (editing) { onUpdate(item); navigate('/manage', { replace: true }); setNotice('Kegiatan berhasil diperbarui.') }
    else { onAdd(item); setForm(blankForm); setNotice('Kegiatan berhasil ditambahkan.') }
  }
  const startEdit = item => navigate(`/manage?edit=${encodeURIComponent(item.id)}`)
  const remove = item => {
    if (window.confirm(`Hapus kegiatan "${item.judul}"?`)) {
      onDelete(item.id)
      if (editing?.id === item.id) { navigate('/manage', { replace: true }); setForm(blankForm) }
      setNotice('Kegiatan berhasil dihapus.')
    }
  }
  const cancelEdit = () => { navigate('/manage'); setForm(blankForm); setErrors({}) }

  return <>
    <PageHeading
      eyebrow="EVENT MANAGEMENT"
      title="Kelola kegiatan."
      description="Catat agenda komunitas, perbarui informasi acara, dan rapikan daftar kegiatan."
    />
    <div className="grid items-start gap-5 lg:grid-cols-12">
      <section className="panel rise p-5 sm:p-6 lg:col-span-5" style={{ '--i': 1 }}>
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="section-title">{editing ? 'Edit kegiatan' : 'Tambah kegiatan'}</h2>
            <p className="section-subtitle">{editing ? 'Perbarui detail agenda komunitas.' : 'Isi informasi kegiatan baru.'}</p>
          </div>
          <span className="form-icon"><Plus size={18} /></span>
        </div>

        {notice && <div className="toast rise"><Check size={15} />{notice}</div>}

        <form onSubmit={submit} noValidate className="space-y-4">
          <FormField label="Judul kegiatan" required error={errors.judul}>
            <input className={`input-field ${errors.judul ? 'input-invalid' : ''}`} value={form.judul} onChange={e => change('judul', e.target.value)} placeholder="Contoh: Kelas Dasar React & Tailwind" />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Kategori" required error={errors.kategori}>
              <select className={`select-field ${errors.kategori ? 'input-invalid' : ''}`} value={form.kategori} onChange={e => change('kategori', e.target.value)}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select>
            </FormField>
            <FormField label="Status" required error={errors.status}>
              <select className={`select-field ${errors.status ? 'input-invalid' : ''}`} value={form.status} onChange={e => change('status', e.target.value)}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>
            </FormField>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Tanggal kegiatan" required error={errors.tanggal}>
              <input type="date" className={`input-field ${errors.tanggal ? 'input-invalid' : ''}`} value={form.tanggal} onChange={e => change('tanggal', e.target.value)} />
            </FormField>
            <FormField label="Waktu kegiatan" required error={errors.waktu}>
              <input className={`input-field ${errors.waktu ? 'input-invalid' : ''}`} value={form.waktu} onChange={e => change('waktu', e.target.value)} placeholder="Contoh: 19:00 WIB" />
            </FormField>
          </div>
          <FormField label="Lokasi kegiatan" required error={errors.lokasi}>
            <input className={`input-field ${errors.lokasi ? 'input-invalid' : ''}`} value={form.lokasi} onChange={e => change('lokasi', e.target.value)} placeholder="Contoh: Coworking Space Ruang Tengah, Surakarta" />
          </FormField>
          <FormField label="Deskripsi (opsional)">
            <textarea rows="3" className="input-field resize-y" value={form.deskripsi} onChange={e => change('deskripsi', e.target.value)} placeholder="Informasi tambahan untuk peserta..." />
          </FormField>
          <div className="flex flex-col gap-2 pt-1 sm:flex-row">
            <button type="submit" className="btn-primary flex-1">{editing ? <Check size={16} /> : <Plus size={17} />}{editing ? 'Simpan perubahan' : 'Simpan kegiatan'}</button>
            {editing && <button type="button" onClick={cancelEdit} className="btn-secondary">Batal edit</button>}
          </div>
        </form>
      </section>

      <section className="panel rise overflow-hidden lg:col-span-7" style={{ '--i': 2 }}>
        <div className="panel-heading">
          <div>
            <h2 className="section-title">Daftar kegiatan</h2>
            <p className="section-subtitle">{events.length} agenda tersimpan di perangkat ini.</p>
          </div>
          <span className="soft-chip">Local data</span>
        </div>
        {events.length ? <ul className="divide-y divide-slate-100">
          {events.slice().sort((a, b) => a.tanggal.localeCompare(b.tanggal)).map(item =>
            <li key={item.id} className={`list-row ${categoryClass(item.kategori)}`}>
              <div className="flex min-w-0 items-start gap-3">
                <span className="date-tile date-tile-small">
                  <span>{new Date(`${item.tanggal}T00:00:00`).toLocaleDateString('id-ID', { day: '2-digit' })}</span>
                  <small>{new Date(`${item.tanggal}T00:00:00`).toLocaleDateString('id-ID', { month: 'short' })}</small>
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-slate-800">{item.judul}</p>
                  <p className="mt-1 truncate text-xs text-slate-500">{formatDate(item.tanggal)} · {item.waktu} · {item.lokasi}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="category-pill">{item.kategori}</span>
                    <StatusBadge status={item.status} />
                    <CountdownBadge event={item} />
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button onClick={() => startEdit(item)} className="table-action"><Edit3 size={15} /><span>Edit</span></button>
                <button onClick={() => remove(item)} className="table-action table-action-danger"><Trash2 size={15} /><span>Hapus</span></button>
              </div>
            </li>)}
        </ul> : <EmptyState icon={<CalendarDays size={22} />} title="Belum ada kegiatan" description="Tambahkan agenda pertama melalui formulir di samping." />}
      </section>
    </div>
  </>
}

function FormField({ label, required, error, children }) {
  return <label className="block">
    <span className="field-label">{label}{required && <span className="ml-1 text-rose-500">*</span>}</span>
    {children}
    {error && <span className="field-error">{error}</span>}
  </label>
}

function EmptyState({ icon, title, description, action }) {
  return <div className="rise flex flex-col items-center px-5 py-12 text-center">
    <span className="empty-icon">{icon}</span>
    <h3 className="mt-4 font-bold text-slate-800">{title}</h3>
    <p className="mt-1.5 max-w-sm text-[13px] leading-6 text-slate-500">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
}

function About() {
  const features = [
    ['Dashboard agenda', 'Ringkasan total kegiatan, agenda akan datang, dan kegiatan selesai beserta grafik per kategori.'],
    ['Explore & pencarian', 'Cari berdasarkan judul atau lokasi dan filter kategori maupun status.'],
    ['Urutkan agenda terdekat', 'Agenda berstatus "Akan Datang" tampil paling atas sesuai selisih tanggal terdekat.'],
    ['Kelola kegiatan', 'Tambah, edit, dan hapus kegiatan dengan validasi input pada satu form terkontrol.'],
    ['Badge hitung mundur', 'Kartu kegiatan menampilkan "Besok", "3 hari lagi", atau "Sudah lewat" secara otomatis.'],
    ['Cuaca lokasi acara', 'Perkiraan cuaca kota acara diambil dari Open-Meteo tanpa API key.'],
    ['Penyimpanan lokal', 'Data tersimpan otomatis di browser melalui hook useLocalStorage.'],
  ]
  return <>
    <PageHeading
      eyebrow="ABOUT THE PROJECT"
      title="Komunitas bergerak bersama."
      description="CrewAgenda membantu pengurus dan anggota menjaga kegiatan tetap terorganisir."
    />
    <div className="grid gap-5 lg:grid-cols-12">
      <section className="panel rise p-6 sm:p-8 lg:col-span-5" style={{ '--i': 1 }}>
        <span className="about-icon"><Users size={25} /></span>
        <h2 className="mt-5 text-xl font-extrabold tracking-tight text-slate-900">Semua agenda, satu tempat.</h2>
        <p className="mt-3 text-[13.5px] leading-7 text-slate-600">CrewAgenda dirancang untuk komunitas hobi, belajar, dan warga yang membutuhkan cara sederhana untuk mencatat jadwal, lokasi, waktu, dan status kegiatan yang biasanya tersebar di grup obrolan.</p>
        <p className="mt-3 text-[13.5px] leading-7 text-slate-600">Dengan urutan agenda terdekat dan badge hitung mundur, pengurus dan anggota lebih mudah melihat kegiatan yang perlu dipersiapkan terlebih dahulu.</p>
      </section>
      <section className="panel rise p-6 lg:col-span-7" style={{ '--i': 2 }}>
        <h2 className="section-title">Fitur aplikasi</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {features.map(([title, desc]) => <div key={title} className="flex gap-3">
            <span className="feature-check"><Check size={14} /></span>
            <div><p className="text-[13px] font-bold text-slate-800">{title}</p><p className="mt-0.5 text-[11.5px] leading-5 text-slate-500">{desc}</p></div>
          </div>)}
        </div>
      </section>
    </div>
    <section className="panel rise mt-5 p-6" style={{ '--i': 3 }}>
      <h2 className="section-title">Teknologi & sumber data</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-[13px] font-bold text-slate-800">Open-Meteo</p>
          <p className="mt-1 text-[11.5px] leading-5 text-slate-500">Geocoding dan data cuaca publik untuk lokasi kegiatan, tanpa API key.</p>
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="text-link mt-2">open-meteo.com <ArrowRight size={13} /></a>
        </div>
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-[13px] font-bold text-slate-800">Tech stack</p>
          <p className="mt-1 text-[11.5px] leading-5 text-slate-500">React, Vite, React Router, Tailwind CSS, Chart.js, dan Lucide Icons.</p>
        </div>
      </div>
      <p className="mt-5 text-[11.5px] text-slate-400">Profil pembuat: project latihan pengembangan web untuk komunitas. Tidak menampilkan data pribadi.</p>
    </section>
  </>
}

function NotFound() {
  return <div className="panel rise flex min-h-[440px] flex-col items-center justify-center px-5 text-center">
    <span className="text-[86px] font-black leading-none tracking-tighter text-slate-200">404</span>
    <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">Halaman tidak ditemukan</h1>
    <p className="mt-2 max-w-sm text-[13px] leading-6 text-slate-500">Alamat halaman tidak valid atau agenda yang dicari sudah tidak tersedia.</p>
    <Link to="/" className="btn-primary mt-6"><ArrowLeft size={16} />Kembali ke Dashboard</Link>
  </div>
}

export default App