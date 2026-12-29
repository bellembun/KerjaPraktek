import { 
  FaMapMarkerAlt, FaPhone, FaEnvelope, FaGlobe, 
  FaFacebookF, FaInstagram, FaYoutube, FaWhatsapp,
  FaChevronRight
} from 'react-icons/fa';
import logoImg from '../assets/logo.png';
import './Footer.css';

function Footer() {
  return (
    <footer className="footer">
      {/* Top decorative line */}
      <div className="footer__top-line"></div>

      <div className="container">
        <div className="footer__grid">
          {/* Column 1: Info */}
          <div className="footer__col">
            <div className="footer__brand">
              <img src={logoImg} alt="Logo Pengadilan Agama Kota Cimahi" className="footer__brand-logo" />
              <div>
                <h3 className="footer__brand-title">Pengadilan Agama</h3>
                <p className="footer__brand-subtitle">Kota Cimahi Kelas II</p>
              </div>
            </div>
            <p className="footer__desc">
              Mewujudkan peradilan agama yang agung, bersih, dan melayani dengan sepenuh hati 
              untuk masyarakat Kota Cimahi dan sekitarnya.
            </p>
            <div className="footer__socials">
              <a href="https://www.facebook.com/share/1CcnHbJVdC/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" className="footer__social" aria-label="Facebook"><FaFacebookF /></a>
              <a href="https://www.instagram.com/pa.kotacimahi/" target="_blank" rel="noopener noreferrer" className="footer__social" aria-label="Instagram"><FaInstagram /></a>
              <a href="https://www.youtube.com/channel/UCEEumbm787379_CQ9AQblCg" target="_blank" rel="noopener noreferrer" className="footer__social" aria-label="YouTube"><FaYoutube /></a>
              <a href="https://wa.me/6281121111522?text=Info" target="_blank" rel="noopener noreferrer" className="footer__social" aria-label="WhatsApp"><FaWhatsapp /></a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="footer__col">
            <h4 className="footer__col-title">Tautan Cepat</h4>
            <ul className="footer__links">
              <li><a href="#"><FaChevronRight className="footer__link-icon" /> Profil Pengadilan</a></li>
              <li><a href="#"><FaChevronRight className="footer__link-icon" /> Layanan Publik</a></li>
              <li><a href="#"><FaChevronRight className="footer__link-icon" /> E-Court</a></li>
              <li><a href="#"><FaChevronRight className="footer__link-icon" /> SIPP Online</a></li>
              <li><a href="#"><FaChevronRight className="footer__link-icon" /> PPID</a></li>
            </ul>
          </div>

          {/* Column 3: Links */}
          <div className="footer__col">
            <h4 className="footer__col-title">Layanan</h4>
            <ul className="footer__links">
              <li><a href="#"><FaChevronRight className="footer__link-icon" /> Informasi Perkara</a></li>
              <li><a href="#"><FaChevronRight className="footer__link-icon" /> Jadwal Sidang</a></li>
              <li><a href="#"><FaChevronRight className="footer__link-icon" /> Pengaduan</a></li>
              <li><a href="#"><FaChevronRight className="footer__link-icon" /> Posbakum</a></li>
              <li><a href="#"><FaChevronRight className="footer__link-icon" /> Gugatan Mandiri</a></li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="footer__col">
            <h4 className="footer__col-title">Hubungi Kami</h4>
            <div className="footer__contacts">
              <div className="footer__contact">
                <FaMapMarkerAlt className="footer__contact-icon" />
                <span>Jl. Encep Kartawiria No. 28, Cimahi Tengah, Kota Cimahi 40526</span>
              </div>
              <div className="footer__contact">
                <FaPhone className="footer__contact-icon" />
                <span>(022) 6631 334</span>
              </div>
              <div className="footer__contact">
                <FaEnvelope className="footer__contact-icon" />
                <span>info@pa-cimahi.go.id</span>
              </div>
              <div className="footer__contact">
                <FaGlobe className="footer__contact-icon" />
                <span>www.pa-cimahi.go.id</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="footer__bottom">
        <div className="container">
          <p className="footer__copyright">
            © {new Date().getFullYear()} Pengadilan Agama Kota Cimahi. Hak Cipta Dilindungi.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
