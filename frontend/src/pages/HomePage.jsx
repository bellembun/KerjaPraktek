import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import QuickAccess from '../components/QuickAccess';
import SocialSidebar from '../components/SocialSidebar';
import VirtualAssistant from '../components/VirtualAssistant';
import Footer from '../components/Footer';

function HomePage() {
  return (
    <div className="home-page">
      {/* Top Navigation */}
      <Navbar />

      {/* Floating Social Media Links on Left */}
      <SocialSidebar />

      {/* Main Content Sections */}
      <main>
        {/* 1. Hero Section */}
        <HeroSection />

        {/* 2. Quick Access Services Grid (Pengambilan Tiket) */}
        <QuickAccess />
      </main>

      {/* Floating Virtual Assistant (SAPA) Chatbot on Bottom-Right */}
      <VirtualAssistant />

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default HomePage;
