import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaBars, FaTimes, FaSignInAlt, FaUserShield } from 'react-icons/fa';
import logoImg from '../assets/logo.png';
import './Navbar.css';

const menuItems = [
  {
    label: 'Pengambilan Tiket',
    to: '/pengambilan-tiket',
  },
];

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const hasAdminToken = Boolean(localStorage.getItem('pa_admin_token'));

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__container">
        {/* Logo */}
        <Link to="/" className="navbar__logo">
          <img src={logoImg} alt="Logo Pengadilan Agama Kota Cimahi" className="navbar__logo-img" />
          <div className="navbar__logo-text">
            <span className="navbar__logo-title">MAHKAMAH AGUNG REPUBLIK INDONESIA</span>
            <span className="navbar__logo-subtitle">PENGADILAN AGAMA KOTA CIMAHI KELAS II</span>
          </div>
        </Link>

        {/* Desktop Menu & Login */}
        <div className="navbar__right">
          <div className="navbar__menu">
            {menuItems.map((item, index) => (
              <div key={index} className="navbar__item">
                <Link to={item.to} className="navbar__link">
                  {item.label}
                </Link>
              </div>
            ))}
          </div>

          <Link
            to={hasAdminToken ? '/admin/dashboard' : '/admin/login'}
            target="_blank"
            rel="noopener noreferrer"
            className="navbar__login-btn"
          >
            {hasAdminToken ? <FaUserShield /> : <FaSignInAlt />}
            <span>{hasAdminToken ? 'Admin' : 'Login'}</span>
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          className="navbar__toggle"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle menu"
        >
          {isOpen ? <FaTimes size={22} /> : <FaBars size={22} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`navbar__mobile ${isOpen ? 'navbar__mobile--open' : ''}`}>
        {menuItems.map((item, index) => (
          <div key={index} className="navbar__mobile-item">
            <Link
              to={item.to}
              className="navbar__mobile-link"
              onClick={() => setIsOpen(false)}
            >
              {item.label}
            </Link>
          </div>
        ))}
        <div className="navbar__mobile-item">
          <Link
            to={hasAdminToken ? '/admin/dashboard' : '/admin/login'}
            target="_blank"
            rel="noopener noreferrer"
            className="navbar__mobile-link navbar__mobile-login"
            onClick={() => setIsOpen(false)}
          >
            {hasAdminToken ? <FaUserShield /> : <FaSignInAlt />}
            <span>{hasAdminToken ? 'Dashboard Admin' : 'Login Admin'}</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
