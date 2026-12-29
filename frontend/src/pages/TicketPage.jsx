import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FaCalendarAlt,
  FaUser,
  FaTicketAlt,
  FaCheckCircle,
  FaSearch,
  FaSyncAlt,
  FaArrowLeft,
  FaClock,
  FaBullhorn,
  FaTimesCircle,
} from 'react-icons/fa';
import api from '../api/client';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './TicketPage.css';

const SERVICE_OPTIONS = [
  'Pendaftaran Perkara Baru',
  'Pengadilan Produk',
  'Lainnya',
];

const STATUS_META = {
  menunggu: { label: 'Menunggu', className: 'status-badge--menunggu', icon: FaClock },
  dipanggil: { label: 'Dipanggil', className: 'status-badge--dipanggil', icon: FaBullhorn },
  selesai: { label: 'Selesai', className: 'status-badge--selesai', icon: FaCheckCircle },
  batal: { label: 'Batal', className: 'status-badge--batal', icon: FaTimesCircle },
};

function formatDisplayDate(dateStr) {
  if (!dateStr) return '-';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function TicketPage() {
  const [activeTab, setActiveTab] = useState('ambil');
  const [days, setDays] = useState([]);
  const [loadingDays, setLoadingDays] = useState(true);
  const [daysError, setDaysError] = useState('');

  // Step state: 1 = pilih tanggal, 2 = isi data diri, 3 = tiket terbit & status
  const [step, setStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    nik: '',
    serviceType: SERVICE_OPTIONS[0],
    notes: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [issuedTicket, setIssuedTicket] = useState(() => {
    const saved = localStorage.getItem('pa_last_ticket');
    return saved ? JSON.parse(saved) : null;
  });

  // Lookup state
  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);

  const fetchDays = async () => {
    setLoadingDays(true);
    setDaysError('');
    try {
      const res = await api.get('/days');
      if (res.data.success) {
        setDays(res.data.data);
      }
    } catch {
      setDaysError('Gagal memuat daftar hari layanan. Pastikan server backend aktif.');
    } finally {
      setLoadingDays(false);
    }
  };

  useEffect(() => {
    fetchDays();
  }, []);

  const handleSelectDate = (day) => {
    if (!day.isOpen) return;
    setSelectedDate(day.date);
    setFormError('');
  };

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!selectedDate) {
      setFormError('Silakan pilih tanggal kunjungan terlebih dahulu.');
      return;
    }
    if (!formData.fullName.trim() || !formData.phone.trim()) {
      setFormError('Nama lengkap dan nomor HP/WhatsApp wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/tickets', {
        date: selectedDate,
        ...formData,
      });
      if (res.data.success) {
        const ticket = res.data.data;
        setIssuedTicket(ticket);
        localStorage.setItem('pa_last_ticket', JSON.stringify(ticket));
        setStep(3);
        fetchDays();
      }
    } catch (err) {
      setFormError(
        err.response?.data?.message || 'Terjadi kesalahan saat menerbitkan tiket.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const refreshTicketStatus = async (ticketNumber, isLookup = false) => {
    if (!ticketNumber) return;
    if (isLookup) {
      setLookupLoading(true);
      setLookupError('');
    }
    try {
      const res = await api.get(`/tickets/status/${encodeURIComponent(ticketNumber)}`);
      if (res.data.success) {
        if (isLookup) {
          setLookupResult(res.data.data);
        } else {
          setIssuedTicket(res.data.data);
          localStorage.setItem('pa_last_ticket', JSON.stringify(res.data.data));
        }
      }
    } catch (err) {
      if (isLookup) {
        setLookupResult(null);
        setLookupError(err.response?.data?.message || 'Tiket tidak ditemukan.');
      }
    } finally {
      if (isLookup) setLookupLoading(false);
    }
  };

  const handleLookupSubmit = (e) => {
    e.preventDefault();
    if (!lookupQuery.trim()) return;
    refreshTicketStatus(lookupQuery.trim(), true);
  };

  const handleStartNew = () => {
    setStep(1);
    setSelectedDate('');
    setFormData({
      fullName: '',
      phone: '',
      nik: '',
      serviceType: SERVICE_OPTIONS[0],
      notes: '',
    });
    setFormError('');
  };

  const renderStatusBadge = (status) => {
    const meta = STATUS_META[status] || STATUS_META.menunggu;
    const Icon = meta.icon;
    return (
      <span className={`status-badge ${meta.className}`}>
        <Icon /> {meta.label}
      </span>
    );
  };

  return (
    <div className="ticket-page">
      <Navbar />

      <header className="ticket-hero">
        <div className="container">
          <Link to="/" className="ticket-hero__back">
            <FaArrowLeft /> Kembali ke Beranda
          </Link>
          <h1 className="ticket-hero__title">Pengambilan Tiket Pelayanan</h1>
          <p className="ticket-hero__subtitle">
            Pilih tanggal kunjungan, lengkapi data diri Anda, dapatkan nomor tiket, dan pantau status antrean secara langsung.
          </p>

          <div className="ticket-tabs">
            <button
              type="button"
              className={`ticket-tab ${activeTab === 'ambil' ? 'ticket-tab--active' : ''}`}
              onClick={() => setActiveTab('ambil')}
            >
              <FaTicketAlt /> Ambil Tiket Baru
            </button>
            <button
              type="button"
              className={`ticket-tab ${activeTab === 'cek' ? 'ticket-tab--active' : ''}`}
              onClick={() => {
                setActiveTab('cek');
                if (issuedTicket && !lookupQuery) {
                  setLookupQuery(issuedTicket.ticketNumber);
                  refreshTicketStatus(issuedTicket.ticketNumber, true);
                }
              }}
            >
              <FaSearch /> Cek Status Tiket
            </button>
          </div>
        </div>
      </header>

      <main className="ticket-main container">
        {activeTab === 'ambil' ? (
          <div className="ticket-card">
            {/* Stepper */}
            <div className="ticket-stepper">
              <div className={`ticket-step ${step >= 1 ? 'ticket-step--active' : ''}`}>
                <span className="ticket-step__num">1</span>
                <span>Pilih Tanggal</span>
              </div>
              <div className="ticket-step__line" />
              <div className={`ticket-step ${step >= 2 ? 'ticket-step--active' : ''}`}>
                <span className="ticket-step__num">2</span>
                <span>Isi Data Diri</span>
              </div>
              <div className="ticket-step__line" />
              <div className={`ticket-step ${step >= 3 ? 'ticket-step--active' : ''}`}>
                <span className="ticket-step__num">3</span>
                <span>Nomor & Status Tiket</span>
              </div>
            </div>

            {step === 1 && (
              <div className="ticket-section">
                <h2 className="ticket-section__title">
                  <FaCalendarAlt /> Langkah 1: Pilih Tanggal Kunjungan
                </h2>
                <p className="ticket-section__desc">
                  Silakan pilih tanggal pelayanan yang tersedia (status Buka).
                </p>

                {daysError && <div className="ticket-alert ticket-alert--error">{daysError}</div>}

                {loadingDays ? (
                  <p className="ticket-loading">Memuat jadwal hari pelayanan...</p>
                ) : (
                  <div className="days-grid">
                    {days.map((day) => {
                      const isDisabled = !day.isOpen;
                      const isSelected = selectedDate === day.date;
                      return (
                        <button
                          key={day.date}
                          type="button"
                          disabled={isDisabled}
                          onClick={() => handleSelectDate(day)}
                          className={`day-card ${isSelected ? 'day-card--selected' : ''} ${
                            isDisabled ? 'day-card--disabled' : ''
                          }`}
                        >
                          <span className="day-card__date">{formatDisplayDate(day.date)}</span>
                          <span className="day-card__note">{day.note || 'Pelayanan PTSP'}</span>
                          <div className="day-card__footer">
                            {!day.isOpen ? (
                              <span className="day-card__badge day-card__badge--closed">Tutup</span>
                            ) : (
                              <span className="day-card__badge day-card__badge--open">Buka</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="ticket-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={!selectedDate}
                    onClick={() => setStep(2)}
                  >
                    Lanjut Isi Data Diri →
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <form className="ticket-section" onSubmit={handleSubmitTicket}>
                <h2 className="ticket-section__title">
                  <FaUser /> Langkah 2: Isi Data Diri
                </h2>
                <p className="ticket-section__desc">
                  Tanggal dipilih: <strong>{formatDisplayDate(selectedDate)}</strong>
                </p>

                {formError && <div className="ticket-alert ticket-alert--error">{formError}</div>}

                <div className="form-grid">
                  <div className="form-group">
                    <label>Nama Lengkap *</label>
                    <input
                      type="text"
                      required
                      placeholder="Masukkan nama lengkap sesuai KTP"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Nomor HP / WhatsApp *</label>
                    <input
                      type="tel"
                      required
                      placeholder="Contoh: 081234567890"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>NIK (Opsional)</label>
                    <input
                      type="text"
                      placeholder="16 digit NIK"
                      value={formData.nik}
                      onChange={(e) => setFormData({ ...formData, nik: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Keperluan Layanan *</label>
                    <select
                      value={formData.serviceType}
                      onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                    >
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group form-group--full">
                    <label>Catatan Tambahan (Opsional)</label>
                    <textarea
                      rows={3}
                      placeholder="Tulis keterangan tambahan jika diperlukan..."
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    />
                  </div>
                </div>

                <div className="ticket-actions ticket-actions--between">
                  <button type="button" className="btn-secondary" onClick={() => setStep(1)}>
                    ← Ubah Tanggal
                  </button>
                  <button type="submit" className="btn-primary" disabled={submitting}>
                    {submitting ? 'Memproses...' : 'Terbitkan Nomor Tiket'}
                  </button>
                </div>
              </form>
            )}

            {step === 3 && issuedTicket && (
              <div className="ticket-section">
                <div className="issued-ticket">
                  <div className="issued-ticket__header">
                    <FaCheckCircle className="issued-ticket__icon" />
                    <h2>Nomor Tiket Anda Berhasil Diterbitkan</h2>
                    <p>Simpan nomor tiket di bawah ini untuk memantau status antrean Anda.</p>
                  </div>

                  <div className="issued-ticket__number-box">
                    <span className="issued-ticket__label">NOMOR TIKET</span>
                    <strong className="issued-ticket__number">{issuedTicket.ticketNumber}</strong>
                    <div className="issued-ticket__status-row">
                      <span>Status Saat Ini:</span>
                      {renderStatusBadge(issuedTicket.status)}
                    </div>
                  </div>

                  <div className="issued-ticket__details">
                    <div>
                      <span>Tanggal Kunjungan</span>
                      <strong>{formatDisplayDate(issuedTicket.date)}</strong>
                    </div>
                    <div>
                      <span>Nama Pengunjung</span>
                      <strong>{issuedTicket.fullName}</strong>
                    </div>
                    <div>
                      <span>No. HP / WhatsApp</span>
                      <strong>{issuedTicket.phone}</strong>
                    </div>
                    <div>
                      <span>Keperluan Layanan</span>
                      <strong>{issuedTicket.serviceType}</strong>
                    </div>
                  </div>

                  <div className="ticket-actions ticket-actions--between">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => refreshTicketStatus(issuedTicket.ticketNumber, false)}
                    >
                      <FaSyncAlt /> Perbarui Status Tiket
                    </button>
                    <button type="button" className="btn-primary" onClick={handleStartNew}>
                      Ambil Tiket Lainnya
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="ticket-card">
            <h2 className="ticket-section__title">
              <FaSearch /> Cek Status Tiket
            </h2>
            <p className="ticket-section__desc">
              Masukkan nomor tiket Anda (contoh: <code>TKT-20261226-001</code>) untuk melihat status terbaru (Menunggu, Dipanggil, Selesai, atau Batal).
            </p>

            <form className="lookup-form" onSubmit={handleLookupSubmit}>
              <input
                type="text"
                placeholder="Masukkan Nomor Tiket..."
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
              />
              <button type="submit" className="btn-primary" disabled={lookupLoading}>
                {lookupLoading ? 'Mencari...' : 'Cek Status'}
              </button>
            </form>

            {lookupError && <div className="ticket-alert ticket-alert--error">{lookupError}</div>}

            {lookupResult && (
              <div className="issued-ticket__number-box" style={{ marginTop: '1.5rem' }}>
                <span className="issued-ticket__label">NOMOR TIKET</span>
                <strong className="issued-ticket__number">{lookupResult.ticketNumber}</strong>
                <div className="issued-ticket__status-row">
                  <span>Status:</span>
                  {renderStatusBadge(lookupResult.status)}
                </div>
                <div className="issued-ticket__details" style={{ marginTop: '1.25rem', textAlign: 'left' }}>
                  <div>
                    <span>Tanggal Kunjungan</span>
                    <strong>{formatDisplayDate(lookupResult.date)}</strong>
                  </div>
                  <div>
                    <span>Nama</span>
                    <strong>{lookupResult.fullName}</strong>
                  </div>
                  <div>
                    <span>Keperluan</span>
                    <strong>{lookupResult.serviceType}</strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default TicketPage;
