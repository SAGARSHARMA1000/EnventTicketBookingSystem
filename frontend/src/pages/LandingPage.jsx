import { useNavigate } from 'react-router-dom';
import HeroSection from '../components/HeroSection';
import AboutSection from '../components/AboutSection';
import FooterSection from '../components/FooterSection';

export default function LandingPage({ isAdmin, isAuthenticated }) {
  const navigate = useNavigate();

  const handleExplore = () => {
    navigate('/events');
  };

  return (
    <main className="mx-auto max-w-7xl space-y-12 px-4 py-6 sm:px-6 lg:px-8">
      <HeroSection
        isAdmin={isAdmin}
        onExplore={handleExplore}
        onCreateEvent={() => navigate('/admin/dashboard')}
      />
      <AboutSection onExplore={handleExplore} />
      <FooterSection onExplore={handleExplore} isAuthenticated={isAuthenticated} />
    </main>
  );
}
