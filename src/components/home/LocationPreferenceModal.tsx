import React, { useState } from 'react';
import { MapPin, X, Search } from 'lucide-react';

const POPULAR_CITIES = [
  'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai',
  'Pune', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Surat',
];

interface Props {
  onSave: (location: string) => void;
  onSkip: () => void;
}

const LocationPreferenceModal: React.FC<Props> = ({ onSave, onSkip }) => {
  const [input, setInput] = useState('');

  const handleSave = () => {
    const loc = input.trim();
    if (loc) onSave(loc);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onSkip} />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 z-10">
        {/* Close */}
        <button
          onClick={onSkip}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full text-[#94A3B8] hover:text-[#374151] hover:bg-[#F1F5F9] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Icon */}
        <div className="w-14 h-14 bg-[rgba(212,117,91,0.1)] rounded-2xl flex items-center justify-center mb-5">
          <MapPin className="w-7 h-7 text-[#D4755B]" />
        </div>

        {/* Heading */}
        <h2 className="font-syne text-2xl font-bold text-[#0F172A] mb-1">
          Where are you looking?
        </h2>
        <p className="font-manrope text-sm text-[#64748B] mb-6">
          Tell us your preferred city and we'll show you the best properties near you.
        </p>

        {/* Input */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            placeholder="Enter city, area or locality…"
            autoFocus
            className="w-full pl-10 pr-4 py-3 border border-[#E6E0DA] rounded-xl font-manrope text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#D4755B]/30 focus:border-[#D4755B] transition-all"
          />
        </div>

        {/* Popular cities */}
        <p className="font-manrope text-xs text-[#94A3B8] mb-2">Popular cities</p>
        <div className="flex flex-wrap gap-2 mb-6">
          {POPULAR_CITIES.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => setInput(city)}
              className={`px-3 py-1.5 rounded-full font-manrope text-xs transition-all border ${
                input === city
                  ? 'bg-[#D4755B] text-white border-[#D4755B]'
                  : 'bg-[#F8F6F6] text-[#374151] border-[#E6E0DA] hover:border-[#D4755B] hover:text-[#D4755B]'
              }`}
            >
              {city}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onSkip}
            className="flex-1 py-3 border border-[#E6E0DA] rounded-xl font-manrope text-sm text-[#64748B] hover:bg-[#F8F6F6] transition-colors"
          >
            Skip for now
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!input.trim()}
            className="flex-1 py-3 bg-[#D4755B] text-white rounded-xl font-manrope text-sm font-semibold hover:bg-[#B86851] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Show Properties
          </button>
        </div>
      </div>
    </div>
  );
};

export default LocationPreferenceModal;
