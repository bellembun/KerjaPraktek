import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaSignOutAlt,
  FaTicketAlt,
  FaCalendarAlt,
  FaHome,
  FaPlus,
  FaTrash,
  FaSyncAlt,
} from 'react-icons/fa';
import api from '../api/client';
import logoImg from '../assets/logo.png';
import './AdminDashboardPage.css';

const STATUS_OPTIONS = ['menunggu', 'dipanggil', 'selesai', 'batal'];

function getTodayYMD() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function AdminDashboardPage() {
  const navigate = useNavigate();
  const [adminUser, setAdminUser] = useState(() => {
    const saved = localStorage.getItem('pa_admin_user');
    return saved ? JSON.parse(saved) : { name: 'Administrator' };
  });
  const [activeTab, setActiveTab] = useState('tickets');

  // Tickets state
  const [filterDate, setFilterDate] = useState(getTodayYMD());
  const [tickets, setTickets] = useState([]);
  const [summary, setSummary] = useState({ total: 0, menunggu: 0, dipanggil: 0, selesai: 0, batal: 0 });
  const [loadingTickets, setLoadingTickets] = useState(false);

  // Days state
  const [days, setDays] = useState([]);
  const [loadingDays, setLoadingDays] = useState(false);
  const [newDay, setNewDay] = useState({
    date: getTodayYMD(),
    isOpen: true,
    note: 'Pelayanan PTSP Reguler',
  });
  const [feedback, setFeedback] = useState('');

  const handleLogout = useCallback(() => {
    localStorage.removeItem('pa_admin_token');
    localStorage.removeItem('pa_admin_user');
    navigate('/admin/login', { replace: true });
  }, [navigate]);

  useEffect(() => {
    const verifyAuth = async () => {
      try {
        const res = await api.get('/auth/me');
        if (res.data.success) {
          setAdminUser(res.data.user);
        }
      } catch {
        handleLogout();
      }
    };
    verifyAuth();
  }, [handleLogout]);

  const fetchTickets = useCallback(async () => {
    setLoadingTickets(true);
    try {
      const query = filterDate ? `?date=${filterDate}` : '';
      const res = await api.get(`/admin/tickets${query}`);
      if (res.data.success) {
        setTickets(res.data.data);
        setSummary(res.data.summary);
      }
    } catch {
      setFeedback('Gagal memuat daftar tiket.');
    } finally {
      setLoadingTickets(false);
    }
  }, [filterDate]);

  const fetchDays = useCallback(async () => {
    setLoadingDays(true);
    try {
      const res = await api.get('/admin/days');
      if (res.data.success) {
        setDays(res.data.data);
      }
    } catch {
      setFeedback('Gagal memuat daftar hari.');
    } finally {
      setLoadingDays(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'tickets') {
      fetchTickets();
    } else {
      fetchDays();
    }
  }, [activeTab, fetchTickets, fetchDays]);

  const handleStatusChange = async (ticketId, status) => {
    try {
      const res = await api.patch(`/admin/tickets/${ticketId}/status`, { status });
      if (res.data.success) {
        setFeedback(`Status tiket berhasil diperbarui menjadi "${status}".`);
        fetchTickets();
      }
    } catch {
      setFeedback('Gagal memperbarui status tiket.');
    }
  };

  const handleAddOrUpdateDay = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/days', newDay);
      if (res.data.success) {
        setFeedback(`Jadwal tanggal ${newDay.date} berhasil disimpan.`);
        fetchDays();
      }
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Gagal menyimpan jadwal hari.');
    }
  };

  const handleToggleDay = async (day) => {
    try {
      const res = await api.patch(`/admin/days/${day.date}`, { isOpen: !day.isOpen });
      if (res.data.success) {
        setFeedback(`Status tanggal ${day.date} diubah menjadi ${!day.isOpen ? 'Buka' : 'Tutup'}.`);
        fetchDays();
      }
    } catch {
      setFeedback('Gagal mengubah status hari.');
    }
  };

  const handleDeleteDay = async (date) => {
    try {
      const res = await api.delete(`/admin/days/${date}`);
      if (res.data.success) {
        setFeedback(`Tanggal ${date} dihapus.`);
        fetchDays();
      }
    } catch {
      setFeedback('Gagal menghapus tanggal.');
    }
  };

  return (
    <div className="admin-dash">
      <header className="admin-dash__topbar">
        <div className="admin-dash__brand">
          <img src={logoImg} alt="Logo PA Cimahi" />
          <div>
            <strong>Dashboard Admin PA Cimahi</strong>
            <span>Halo, {adminUser?.name || 'Administrator'}</span>
          </div>
        </div>

        <div className="admin-dash__top-actions">
          <Link to="/" className="admin-dash__link-home">
            <FaHome /> Beranda
          </Link>
          <button type="button" className="admin-dash__logout" onClick={handleLogout}>
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </header>

      <main className="admin-dash__main container">
        <div className="admin-dash__tabs">
          <button
            type="button"
            className={`admin-dash__tab ${activeTab === 'tickets' ? 'admin-dash__tab--active' : ''}`}
            onClick={() => setActiveTab('tickets')}
          >
            <FaTicketAlt /> Daftar Tiket per Tanggal
          </button>
          <button
            type="button"
            className={`admin-dash__tab ${activeTab === 'days' ? 'admin-dash__tab--active' : ''}`}
            onClick={() => setActiveTab('days')}
          >
            <FaCalendarAlt /> Kelola Daftar Hari
          </button>
        </div>

        {feedback && (
          <div className="admin-dash__feedback" onClick={() => setFeedback('')}>
            {feedback} <span>(klik untuk tutup)</span>
          </div>
        )}

        {activeTab === 'tickets' ? (
          <section className="admin-dash__panel">
            <div className="admin-dash__panel-header">
              <div>
                <h2>Daftar Tiket Pengunjung</h2>
                <p>Filter berdasarkan tanggal dan perbarui status antrean tiket.</p>
              </div>
              <div className="admin-dash__filter">
                <label>Tanggal:</label>
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                />
                <button type="button" className="btn-outline" onClick={() => setFilterDate('')}>
                  Semua Tanggal
                </button>
                <button type="button" className="btn-outline" onClick={fetchTickets}>
                  <FaSyncAlt /> Refresh
                </button>
              </div>
            </div>

            <div className="admin-dash__stats">
              <div className="stat-box"><span>Total</span><strong>{summary.total}</strong></div>
              <div className="stat-box stat-box--menunggu"><span>Menunggu</span><strong>{summary.menunggu}</strong></div>
              <div className="stat-box stat-box--dipanggil"><span>Dipanggil</span><strong>{summary.dipanggil}</strong></div>
              <div className="stat-box stat-box--selesai"><span>Selesai</span><strong>{summary.selesai}</strong></div>
              <div className="stat-box stat-box--batal"><span>Batal</span><strong>{summary.batal}</strong></div>
            </div>

            <div className="admin-dash__table-wrap">
              <table className="admin-dash__table">
                <thead>
                  <tr>
                    <th>No. Tiket</th>
                    <th>Tanggal</th>
                    <th>Nama</th>
                    <th>No. HP</th>
                    <th>Keperluan</th>
                    <th>Status</th>
                    <th>Perbarui Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingTickets ? (
                    <tr><td colSpan={7} className="table-empty">Memuat data tiket...</td></tr>
                  ) : tickets.length === 0 ? (
                    <tr><td colSpan={7} className="table-empty">Belum ada tiket pada tanggal ini.</td></tr>
                  ) : (
                    tickets.map((ticket) => (
                      <tr key={ticket.id}>
                        <td><strong>{ticket.ticketNumber}</strong></td>
                        <td>{ticket.date}</td>
                        <td>{ticket.fullName}</td>
                        <td>{ticket.phone}</td>
                        <td>{ticket.serviceType}</td>
                        <td>
                          <span className={`badge-status badge-status--${ticket.status}`}>
                            {ticket.status}
                          </span>
                        </td>
                        <td>
                          <select
                            className="status-select"
                            value={ticket.status}
                            onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                          >
                            {STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st.charAt(0).toUpperCase() + st.slice(1)}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <section className="admin-dash__panel">
            <div className="admin-dash__panel-header">
              <div>
                <h2>Kelola Daftar Hari Pelayanan</h2>
                <p>Tambah, buka/tutup, atau hapus tanggal yang tersedia pada halaman pengambilan tiket.</p>
              </div>
            </div>

            <form className="day-form" onSubmit={handleAddOrUpdateDay}>
              <div className="day-form__field">
                <label>Tanggal</label>
                <input
                  type="date"
                  required
                  value={newDay.date}
                  onChange={(e) => setNewDay({ ...newDay, date: e.target.value })}
                />
              </div>
              <div className="day-form__field">
                <label>Status</label>
                <select
                  value={newDay.isOpen ? 'open' : 'closed'}
                  onChange={(e) => setNewDay({ ...newDay, isOpen: e.target.value === 'open' })}
                >
                  <option value="open">Buka</option>
                  <option value="closed">Tutup</option>
                </select>
              </div>
              <div className="day-form__field day-form__field--wide">
                <label>Keterangan</label>
                <input
                  type="text"
                  placeholder="Contoh: Pelayanan PTSP Reguler"
                  value={newDay.note}
                  onChange={(e) => setNewDay({ ...newDay, note: e.target.value })}
                />
              </div>
              <button type="submit" className="btn-add-day">
                <FaPlus /> Simpan Hari
              </button>
            </form>

            <div className="admin-dash__table-wrap">
              <table className="admin-dash__table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Status</th>
                    <th>Jumlah Tiket</th>
                    <th>Keterangan</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingDays ? (
                    <tr><td colSpan={5} className="table-empty">Memuat daftar hari...</td></tr>
                  ) : days.length === 0 ? (
                    <tr><td colSpan={5} className="table-empty">Belum ada daftar hari.</td></tr>
                  ) : (
                    days.map((day) => (
                      <tr key={day.date}>
                        <td><strong>{day.date}</strong></td>
                        <td>
                          <span className={`badge-day ${day.isOpen ? 'badge-day--open' : 'badge-day--closed'}`}>
                            {day.isOpen ? 'Buka' : 'Tutup'}
                          </span>
                        </td>
                        <td>{day.bookedCount}</td>
                        <td>{day.note || '-'}</td>
                        <td className="day-actions">
                          <button
                            type="button"
                            className="btn-outline"
                            onClick={() => handleToggleDay(day)}
                          >
                            {day.isOpen ? 'Tutup Hari' : 'Buka Hari'}
                          </button>
                          <button
                            type="button"
                            className="btn-danger"
                            onClick={() => handleDeleteDay(day.date)}
                          >
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default AdminDashboardPage;
