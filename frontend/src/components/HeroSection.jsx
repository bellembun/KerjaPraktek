import { useState } from 'react';
import { FaShieldAlt } from 'react-icons/fa';
import heroBuildingBg from '../assets/hero-building-bg.jpg';
import './HeroSection.css';

function HeroSection() {
  const [heroSettings] = useState({
    hero_badge: 'Zona Integritas WBK & WBBM',
    hero_title: 'Selamat Datang di Pengadilan Agama Kota Cimahi',
    hero_subtitle: 'Mewujudkan Peradilan Agama yang Agung, Bersih, dan Melayani dengan Sepenuh Hati untuk Masyarakat Kota Cimahi.',
  });

  return (
    <section className="hero">
      {/* Decorative background elements */}
      <div className="hero__bg-photo" style={{ backgroundImage: `url(${heroBuildingBg})` }}></div>
      <div className="hero__bg-pattern"></div>
      <div className="hero__bg-overlay"></div>
      <div className="hero__bg-glow"></div>

      {/* Floating decorative shapes */}
      <div className="hero__shape hero__shape--1"></div>
      <div className="hero__shape hero__shape--2"></div>
      <div className="hero__shape hero__shape--3"></div>

      <div className="hero__content container">
        {/* Badge */}
        <div className="hero__badge animate-fade-in-down">
          <FaShieldAlt className="hero__badge-icon" />
          <span>{heroSettings.hero_badge}</span>
        </div>

        {/* Main Heading */}
        <h1 className="hero__title animate-fade-in-up">
          {heroSettings.hero_title.includes('Pengadilan Agama') ? (
            <>
              {heroSettings.hero_title.split('Pengadilan Agama')[0]}
              <span className="hero__title-highlight"> Pengadilan Agama</span>
              <br />
              <span className="hero__title-city">Kota Cimahi</span>
            </>
          ) : (
            heroSettings.hero_title
          )}
        </h1>

        {/* Subtitle */}
        <p className="hero__subtitle animate-fade-in-up animate-delay-2">
          {heroSettings.hero_subtitle}
        </p>
      </div>

      {/* Bottom wave */}
      <div className="hero__wave">
        <svg viewBox="0 0 1440 100" preserveAspectRatio="none">
          <path
            d="M0,40 C360,100 720,0 1080,60 C1260,80 1380,50 1440,40 L1440,100 L0,100 Z"
            fill="var(--surface-bg)"
          />
        </svg>
      </div>
    </section>
  );
}

export default HeroSection;
