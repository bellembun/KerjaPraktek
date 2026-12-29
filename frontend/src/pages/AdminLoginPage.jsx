import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaLock, FaUser, FaArrowLeft, FaSignInAlt } from 'react-icons/fa';
import api from '../api/client';
import logoImg from '../assets/logo.png';
import './AdminLoginPage.css';

function AdminLoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('pa_admin_token');
    if (token) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', { username, password });
      if (res.data.success) {
        localStorage.setItem('pa_admin_token', res.data.token);
        localStorage.setItem('pa_admin_user', JSON.stringify(res.data.user));
        navigate('/admin/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login gagal. Periksa koneksi backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <Link to="/" className="admin-login-back">
          <FaArrowLeft /> Kembali ke Beranda
        </Link>

        <div className="admin-login-header">
          <img src={logoImg} alt="Logo PA Cimahi" className="admin-login-logo" />
          <h1>Login Admin</h1>
          <p>Pengadilan Agama Kota Cimahi Kelas II</p>
        </div>

        {error && <div className="admin-login-error">{error}</div>}

        <form onSubmit={handleSubmit} className="admin-login-form">
          <div className="admin-login-field">
            <label>Username</label>
            <div className="admin-login-input-wrap">
              <FaUser className="admin-login-icon" />
              <input
                type="text"
                required
                placeholder="Masukkan username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div className="admin-login-field">
            <label>Password</label>
            <div className="admin-login-input-wrap">
              <FaLock className="admin-login-icon" />
              <input
                type="password"
                required
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="admin-login-submit" disabled={loading}>
            <FaSignInAlt />
            <span>{loading ? 'Memproses...' : 'Masuk ke Dashboard'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminLoginPage;
