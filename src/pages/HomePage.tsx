import React, { useState, useEffect } from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import { useSEO } from '../hooks/useSEO';
import HeroSection from '../components/home/HeroSection';
import StatsSection from '../components/home/StatsSection';
import AIIntelligenceSection from '../components/home/AIIntelligenceSection';
import CuratedListingsSection from '../components/home/CuratedListingsSection';
import ProcessSection from '../components/home/ProcessSection';
import TrustSignalsSection from '../components/home/TrustSignalsSection';
import TestimonialsSection from '../components/home/TestimonialsSection';
import CTASection from '../components/home/CTASection';
import LocationPreferenceModal from '../components/home/LocationPreferenceModal';
import RecommendedProperties from '../components/home/RecommendedProperties';
import { useAuth } from '../contexts/AuthContext';

// Persists across sessions — the city the user chose
const LOCATION_KEY = 'Propvio_preferredLocation';
// Session-only — clears when the browser tab/window is closed, so the modal
// reappears on the next login session if the user still has no saved location.
const MODAL_SHOWN_SESSION_KEY = 'Propvio_locationModalShown';

const HomePage: React.FC = () => {
  useSEO({
    title: 'Premium Real Estate Platform',
    description: 'Propvio offers AI-powered property search, location trends analysis, and investment insights to find your perfect property in India.',
  });

  const { isAuthenticated, isLoading } = useAuth();
  const [preferredLocation, setPreferredLocation] = useState<string>(() =>
    localStorage.getItem(LOCATION_KEY) ?? ''
  );
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) return;

    // Clear the old localStorage skip key if it exists from a previous build
    localStorage.removeItem('Propvio_locationSkipped');

    const hasLocation = !!localStorage.getItem(LOCATION_KEY);
    // sessionStorage resets each browser session — modal shows once per session
    // even if the user previously clicked "Skip for now".
    const shownThisSession = !!sessionStorage.getItem(MODAL_SHOWN_SESSION_KEY);

    if (!hasLocation && !shownThisSession) {
      sessionStorage.setItem(MODAL_SHOWN_SESSION_KEY, 'true');
      const t = setTimeout(() => setShowModal(true), 400);
      return () => clearTimeout(t);
    }
  }, [isAuthenticated, isLoading]);

  const handleSaveLocation = (location: string) => {
    localStorage.setItem(LOCATION_KEY, location);
    setPreferredLocation(location);
    setShowModal(false);
  };

  const handleSkip = () => {
    // Already marked shown in sessionStorage; just close the modal
    setShowModal(false);
  };

  const handleChangeLocation = () => {
    localStorage.removeItem(LOCATION_KEY);
    sessionStorage.removeItem(MODAL_SHOWN_SESSION_KEY);
    setPreferredLocation('');
    setShowModal(true);
  };

  return (
    <div className="bg-[#F8F6F6] min-h-screen">
      {/* Location preference modal — shown once after login */}
      {showModal && (
        <LocationPreferenceModal
          onSave={handleSaveLocation}
          onSkip={handleSkip}
        />
      )}

      {/* Sticky Navigation */}
      <Navbar />

      {/* Hero Section */}
      <HeroSection />

      {/* Stats Section */}
      <StatsSection />

      {/* AI Intelligence Section */}
      <AIIntelligenceSection />

      {/* Curated Listings Section */}
      <CuratedListingsSection />

      {/* Location-based Recommendations — shown when user has set a preferred location */}
      {preferredLocation && (
        <RecommendedProperties
          location={preferredLocation}
          onChangeLocation={handleChangeLocation}
        />
      )}

      {/* The Path to Your New Beginning Section */}
      <ProcessSection />

      {/* Redefining Real Estate Section */}
      <TrustSignalsSection />

      {/* Testimonials Section */}
      <TestimonialsSection />

      {/* CTA Section */}
      <CTASection />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default HomePage;
