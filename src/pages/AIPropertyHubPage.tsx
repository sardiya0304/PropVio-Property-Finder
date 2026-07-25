import React from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import { useSEO } from '../hooks/useSEO';
import AIPriceCalculator from '../components/ai-hub/AIPriceCalculator';

const AIPropertyHubPage: React.FC = () => {
  useSEO({
    title: 'AI Property Price Calculator',
    description: 'Get an instant AI-powered property price estimate for any location in India.',
  });

  return (
    <div className="bg-[#FAF8F4] min-h-screen">
      <Navbar />

      {/* Page hero */}
      <section className="bg-[#221410] pt-28 pb-10 relative overflow-hidden">
        <div className="pointer-events-none absolute top-10 right-16 w-72 h-72 bg-[rgba(212,117,91,0.12)] rounded-full blur-[70px]" />
        <div className="pointer-events-none absolute -bottom-8 left-10 w-52 h-52 bg-[rgba(212,117,91,0.08)] rounded-full blur-[50px]" />

        <div className="relative max-w-[1280px] mx-auto px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-[rgba(212,117,91,0.15)] border border-[rgba(212,117,91,0.3)] rounded-full px-5 py-2.5 mb-5">
            <span className="font-material-icons text-[#D4755B] text-base">calculate</span>
            <span className="font-manrope font-bold text-sm text-[#D4755B] uppercase tracking-wider">
              AI Property Calculator
            </span>
          </div>
          <h1 className="font-fraunces text-4xl lg:text-5xl font-bold text-white leading-tight mb-4">
            Instant Property Price Estimate
          </h1>
          <p className="font-manrope text-[#9ca3af] text-lg max-w-xl mx-auto leading-relaxed">
            Pin any location in India, enter the property details, and get an AI-powered
            market valuation in seconds — no sign-up or API key required.
          </p>
        </div>
      </section>

      {/* Calculator */}
      <AIPriceCalculator />

      <Footer />
    </div>
  );
};

export default AIPropertyHubPage;
