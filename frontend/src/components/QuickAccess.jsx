import { Link } from 'react-router-dom';
import { FaTicketAlt } from 'react-icons/fa';
import './QuickAccess.css';

function QuickAccess() {
  return (
    <section className="quick-access" id="layanan">
      <div className="container">
        <div className="quick-access__header">
          <h2 className="section-title">Yang Anda Butuhkan?</h2>
          <p className="section-subtitle">
            Akses layanan pengambilan nomor tiket antrean secara online dan pantau status tiket Anda
          </p>
        </div>

        <div className="quick-access__grid quick-access__grid--single">
          <Link to="/pengambilan-tiket" className="quick-access__card">
            <div className="quick-access__card-glow"></div>
            <div className="quick-access__icon-wrap">
              <FaTicketAlt className="quick-access__icon" />
            </div>
            <h3 className="quick-access__title">Pengambilan Tiket</h3>
            <p className="quick-access__desc">
              Pilih tanggal kunjungan, isi data diri, dan dapatkan nomor serta status tiket pelayanan Anda
            </p>
            <span className="quick-access__arrow">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default QuickAccess;
