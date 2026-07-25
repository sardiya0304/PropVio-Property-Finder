import React, { useState, useEffect } from 'react';
import {
  Calculator, MapPin, Home, IndianRupee, TrendingUp, Loader2, AlertCircle,
  Navigation, ExternalLink, X, Sparkles, Building2, BarChart3, CheckCircle2,
  Map,
} from 'lucide-react';
import { aiCalculatorAPI, utilAPI } from '../../services/api';

// ── Helpers ────────────────────────────────────────────────────────────────

function extractCoords(url: string): { lat: number; lon: number } | null {
  if (!url) return null;
  const patterns = [
    /@(-?\d+\.\d+),(-?\d+\.\d+)/,
    /[?&]q=(-?\d+\.\d+)[,+](-?\d+\.\d+)/,
    /[?&]ll=(-?\d+\.\d+),(-?\d+\.\d+)/,
    /\/place\/(-?\d+\.\d+),(-?\d+\.\d+)/,
    /[?&]sll=(-?\d+\.\d+),(-?\d+\.\d+)/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return { lat: parseFloat(m[1]), lon: parseFloat(m[2]) };
  }
  return null;
}

function buildMapSrc(lat: number, lon: number, zoom = 0.008): string {
  return (
    `https://www.openstreetmap.org/export/embed.html` +
    `?bbox=${lon - zoom},${lat - zoom},${lon + zoom},${lat + zoom}` +
    `&layer=mapnik&marker=${lat},${lon}`
  );
}

async function reverseGeocode(lat: number, lon: number): Promise<{ city: string; address: string } | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=14`,
      { headers: { 'Accept-Language': 'en' } }
    );
    if (!res.ok) return null;
    const d = await res.json();
    const a = d.address ?? {};
    const city  = a.city || a.town || a.village || a.county || '';
    const state = a.state || '';
    const address = [city, state].filter(Boolean).join(', ')
      || d.display_name?.split(',').slice(0, 3).join(',').trim()
      || '';
    return { city, address };
  } catch {
    return null;
  }
}

function matchToSupportedCity(detected: string, supported: string[]): string | null {
  if (!detected) return null;
  const lower = detected.toLowerCase().trim();
  const exact   = supported.find(c => c.toLowerCase() === lower);
  if (exact) return exact;
  const partial = supported.find(
    c => lower.includes(c.toLowerCase()) || c.toLowerCase().includes(lower)
  );
  return partial || null;
}

// ── Constants ──────────────────────────────────────────────────────────────

const SUPPORTED_CITIES = [
  'Mumbai', 'Delhi', 'Delhi NCR', 'Bangalore', 'Pune', 'Hyderabad',
  'Chennai', 'Kolkata', 'Ahmedabad', 'Gurgaon', 'Noida', 'Jaipur',
  'Lucknow', 'Indore', 'Nagpur', 'Chandigarh', 'Kochi', 'Surat',
  'Thane', 'Navi Mumbai', 'Mysore', 'Vadodara', 'Nashik',
];

const FURNISHING_OPTIONS = ['Unfurnished', 'Semi-Furnished', 'Fully Furnished'];

const MARKET_STYLE: Record<string, { badge: string; bar: string }> = {
  Premium:     { badge: 'bg-amber-100 text-amber-800 border-amber-200',  bar: 'from-amber-400 to-amber-500'  },
  'Mid-Range': { badge: 'bg-blue-100  text-blue-800  border-blue-200',   bar: 'from-blue-400  to-blue-500'   },
  Affordable:  { badge: 'bg-green-100 text-green-800 border-green-200',  bar: 'from-green-400 to-green-500'  },
};

// ── Types ──────────────────────────────────────────────────────────────────

interface CalculatorResult {
  estimatedPrice: string;
  minPriceFormatted: string;
  maxPriceFormatted: string;
  predictedPriceLakhs: number;
  pricePerSqft: number;
  insight: string;
  marketLabel: string;
  city: string;
  bhk: number;
  areaSqft: number;
  furnishing: string;
}

interface Coords { lat: number; lon: number; }

// ── Component ──────────────────────────────────────────────────────────────

const AIPriceCalculator: React.FC = () => {
  // Location
  const [mapsLink,       setMapsLink]       = useState('');
  const [coords,         setCoords]         = useState<Coords | null>(null);
  const [detectedCity,   setDetectedCity]   = useState('');
  const [resolvedCity,   setResolvedCity]   = useState('Bangalore');
  const [locationLabel,  setLocationLabel]  = useState('');
  const [mapReady,       setMapReady]       = useState(false);
  const [locating,       setLocating]       = useState(false);
  const [resolving,      setResolving]      = useState(false);
  const [geoError,       setGeoError]       = useState('');

  // Property
  const [bhk,       setBhk]       = useState(2);
  const [areaSqft,  setAreaSqft]  = useState(1200);
  const [ageYears,  setAgeYears]  = useState(5);
  const [furnishing,setFurnishing]= useState('Semi-Furnished');

  // Result
  const [result,  setResult]  = useState<CalculatorResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const mapSrc = coords ? buildMapSrc(coords.lat, coords.lon) : null;

  // Pre-fill coords from external link value changes
  useEffect(() => {
    const parsed = extractCoords(mapsLink);
    if (parsed && !coords) {
      setCoords(parsed);
      setMapReady(true);
    }
  }, []);

  const applyCoords = async (lat: number, lon: number, link?: string) => {
    setCoords({ lat, lon });
    setMapReady(true);
    const canonical = link ?? `https://www.google.com/maps/@${lat},${lon},17z`;
    setMapsLink(canonical);

    const geo = await reverseGeocode(lat, lon);
    if (geo) {
      setDetectedCity(geo.city);
      setLocationLabel(geo.address);
      const matched = matchToSupportedCity(geo.city, SUPPORTED_CITIES);
      if (matched) setResolvedCity(matched);
    }
  };

  const handleLinkChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setMapsLink(v);
    setGeoError('');

    const parsed = extractCoords(v);
    if (parsed) {
      await applyCoords(parsed.lat, parsed.lon, v);
      return;
    }

    // Shortened URLs — resolve via backend proxy
    if (v.includes('goo.gl') || v.includes('maps.app')) {
      setResolving(true);
      try {
        const res = await utilAPI.resolveMapsLink(v);
        if (res.data.lat && res.data.lon) {
          await applyCoords(res.data.lat, res.data.lon, v);
        } else if (res.data.resolvedUrl) {
          const p2 = extractCoords(res.data.resolvedUrl);
          if (p2) await applyCoords(p2.lat, p2.lon, v);
        }
      } catch { /* ignore */ } finally {
        setResolving(false);
      }
    }
  };

  const handleCurrentLocation = () => {
    setGeoError('');
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await applyCoords(pos.coords.latitude, pos.coords.longitude);
        setLocating(false);
      },
      (err) => {
        const msgs: Record<number, string> = {
          1: 'Location access denied. Allow it in your browser settings.',
          2: 'Location unavailable. Check your connection and try again.',
          3: 'Location request timed out. Please try again.',
        };
        setGeoError(msgs[err.code] ?? 'Could not get your location.');
        setLocating(false);
      },
      { timeout: 12000, enableHighAccuracy: true }
    );
  };

  const handleClearLocation = () => {
    setMapsLink('');
    setCoords(null);
    setMapReady(false);
    setDetectedCity('');
    setLocationLabel('');
    setGeoError('');
  };

  const calculate = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await aiCalculatorAPI.calculate({ city: resolvedCity, bhk, areaSqft, ageYears, furnishing });
      setResult(res.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not connect to the price calculator. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const mStyle = result ? (MARKET_STYLE[result.marketLabel] ?? MARKET_STYLE['Mid-Range']) : MARKET_STYLE['Mid-Range'];

  return (
    <section className="py-20 bg-gradient-to-b from-[#FAF8F4] to-white">
      <div className="max-w-[1280px] mx-auto px-8">

        {/* ── Section Header ── */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-[rgba(212,117,91,0.1)] border border-[rgba(212,117,91,0.25)] rounded-full px-5 py-2.5 mb-6">
            <Sparkles className="w-4 h-4 text-[#D4755B]" />
            <span className="font-manrope text-sm font-semibold text-[#D4755B] uppercase tracking-widest">
              AI Price Calculator
            </span>
          </div>
          <h2 className="font-fraunces text-4xl lg:text-5xl font-bold text-[#221410] mb-4">
            Know Your Property's Worth
          </h2>
          <p className="font-manrope text-[#6b7280] text-lg max-w-lg mx-auto leading-relaxed">
            Pin any location on the map and get an AI-powered price estimate instantly — no sign-up required.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">

          {/* ══════════════════════════════════════════════════
              LEFT COLUMN — inputs
          ══════════════════════════════════════════════════ */}
          <div className="lg:col-span-2 space-y-5">

            {/* ── Location Card ── */}
            <div className="bg-white rounded-2xl border border-[#e5e0d8] shadow-sm overflow-hidden">
              {/* Card header */}
              <div className="bg-gradient-to-r from-[#221410] to-[#3d2318] px-6 py-4 flex items-center gap-3">
                <div className="w-8 h-8 bg-[#D4755B]/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-4 h-4 text-[#D4755B]" />
                </div>
                <div>
                  <p className="font-manrope text-sm font-bold text-white">Property Location</p>
                  <p className="font-manrope text-xs text-white/50">Pin the exact spot for accurate pricing</p>
                </div>
              </div>

              <div className="p-5 space-y-4">
                {/* GPS button */}
                <button
                  type="button"
                  onClick={handleCurrentLocation}
                  disabled={locating}
                  className="w-full flex items-center justify-center gap-2.5 px-4 py-3.5 bg-[#D4755B] text-white rounded-xl text-sm font-semibold hover:bg-[#B86851] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
                >
                  {locating
                    ? <Loader2 className="w-4 h-4 animate-spin" />
                    : <Navigation className="w-4 h-4" />
                  }
                  {locating ? 'Detecting location…' : 'Use My Current Location'}
                </button>

                {/* Divider */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-[#e5e0d8]" />
                  <span className="font-manrope text-xs text-[#9ca3af] font-semibold">OR</span>
                  <div className="flex-1 h-px bg-[#e5e0d8]" />
                </div>

                {/* Google Maps URL input */}
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9ca3af] pointer-events-none" />
                  <input
                    type="url"
                    value={mapsLink}
                    onChange={handleLinkChange}
                    placeholder="Paste a Google Maps link…"
                    className="w-full pl-10 pr-10 py-3 bg-[#FAF8F4] border border-[#e5e0d8] rounded-xl text-sm text-[#221410] placeholder-[#9ca3af] focus:outline-none focus:border-[#D4755B] focus:ring-2 focus:ring-[rgba(212,117,91,0.15)] transition-all"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {resolving
                      ? <Loader2 className="w-4 h-4 animate-spin text-[#D4755B]" />
                      : mapsLink
                        ? <button type="button" onClick={handleClearLocation}><X className="w-4 h-4 text-[#9ca3af] hover:text-[#221410] transition-colors" /></button>
                        : null
                    }
                  </div>
                </div>
                <p className="font-manrope text-xs text-[#9ca3af] -mt-2">
                  Supports all formats: standard, goo.gl, and maps.app.goo.gl links
                </p>

                {/* Error */}
                {geoError && (
                  <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                    <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                    <span className="font-manrope text-xs text-red-600">{geoError}</span>
                  </div>
                )}

                {/* Map preview */}
                {mapReady && mapSrc ? (
                  <div className="rounded-xl overflow-hidden border border-[#e5e0d8] shadow-sm">
                    <iframe
                      src={mapSrc}
                      title="Property Location Preview"
                      width="100%"
                      height="210"
                      style={{ border: 0, display: 'block' }}
                      loading="lazy"
                    />
                    <div className="px-4 py-2.5 bg-[#FAF8F4] border-t border-[#e5e0d8] flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                        {locationLabel
                          ? <span className="font-manrope text-xs text-[#374151] font-medium truncate">{locationLabel}</span>
                          : <span className="font-manrope text-xs text-[#9ca3af]">
                              {coords?.lat.toFixed(5)}, {coords?.lon.toFixed(5)}
                            </span>
                        }
                      </div>
                      <a
                        href={`https://www.google.com/maps/@${coords?.lat},${coords?.lon},17z`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-3 flex-shrink-0 flex items-center gap-1 text-xs text-[#D4755B] hover:underline font-medium"
                      >
                        Open <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border-2 border-dashed border-[#e5e0d8] bg-[#FAF8F4] h-36 flex flex-col items-center justify-center gap-2">
                    <Map className="w-8 h-8 text-[#D4755B]/25" />
                    <p className="font-manrope text-xs text-[#9ca3af] text-center px-4">
                      Location map preview will appear here
                    </p>
                  </div>
                )}

                {/* Pricing market city — always editable */}
                <div>
                  <label className="flex items-center gap-1.5 font-manrope text-xs font-semibold text-[#9ca3af] uppercase tracking-widest mb-2">
                    <Building2 className="w-3.5 h-3.5 text-[#D4755B]" />
                    Pricing Market
                    {detectedCity && (
                      <span className="normal-case tracking-normal font-normal text-emerald-600 ml-1">
                        · auto-detected
                      </span>
                    )}
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9ca3af] pointer-events-none" />
                    <select
                      value={resolvedCity}
                      onChange={e => setResolvedCity(e.target.value)}
                      className="w-full pl-10 pr-8 py-3 bg-[#FAF8F4] border border-[#e5e0d8] rounded-xl font-manrope text-sm font-semibold text-[#221410] focus:outline-none focus:border-[#D4755B] focus:ring-2 focus:ring-[rgba(212,117,91,0.15)] appearance-none transition-all cursor-pointer"
                    >
                      {SUPPORTED_CITIES.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                      <svg className="w-4 h-4 text-[#9ca3af]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                  <p className="font-manrope text-xs text-[#9ca3af] mt-1.5">
                    {detectedCity
                      ? `Matched from "${detectedCity}" — change if needed`
                      : 'Select your city for accurate market pricing'}
                  </p>
                </div>
              </div>
            </div>

            {/* ── Property Details Card ── */}
            <div className="bg-white rounded-2xl border border-[#e5e0d8] shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-[#221410] to-[#3d2318] px-6 py-4 flex items-center gap-3">
                <div className="w-8 h-8 bg-[#D4755B]/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Home className="w-4 h-4 text-[#D4755B]" />
                </div>
                <div>
                  <p className="font-manrope text-sm font-bold text-white">Property Details</p>
                  <p className="font-manrope text-xs text-white/50">Tell us about the property</p>
                </div>
              </div>

              <div className="p-5 space-y-5">
                {/* BHK */}
                <div>
                  <label className="block font-manrope text-sm font-semibold text-[#374151] mb-2.5">
                    BHK Configuration
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {[1, 2, 3, 4, 5].map(n => (
                      <button
                        key={n}
                        onClick={() => setBhk(n)}
                        className={`py-3 rounded-xl font-manrope font-bold text-sm transition-all ${
                          bhk === n
                            ? 'bg-[#D4755B] text-white shadow-md scale-105'
                            : 'bg-[#FAF8F4] text-[#6b7280] border border-[#e5e0d8] hover:border-[#D4755B] hover:text-[#D4755B]'
                        }`}
                      >
                        {n}BHK
                      </button>
                    ))}
                  </div>
                </div>

                {/* Area */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="font-manrope text-sm font-semibold text-[#374151]">Area</label>
                    <span className="font-manrope text-sm font-bold text-[#D4755B] bg-[rgba(212,117,91,0.1)] px-3 py-1 rounded-lg">
                      {areaSqft.toLocaleString()} sq ft
                    </span>
                  </div>
                  <input
                    type="range" min={300} max={5000} step={50}
                    value={areaSqft}
                    onChange={e => setAreaSqft(Number(e.target.value))}
                    className="w-full accent-[#D4755B]"
                  />
                  <div className="flex justify-between font-manrope text-xs text-[#9ca3af] mt-1">
                    <span>300 sqft</span><span>5,000 sqft</span>
                  </div>
                </div>

                {/* Property Age */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="font-manrope text-sm font-semibold text-[#374151]">Property Age</label>
                    <span className="font-manrope text-sm font-bold text-[#D4755B] bg-[rgba(212,117,91,0.1)] px-3 py-1 rounded-lg">
                      {ageYears === 0 ? 'New / UC' : `${ageYears} yrs`}
                    </span>
                  </div>
                  <input
                    type="range" min={0} max={30} step={1}
                    value={ageYears}
                    onChange={e => setAgeYears(Number(e.target.value))}
                    className="w-full accent-[#D4755B]"
                  />
                  <div className="flex justify-between font-manrope text-xs text-[#9ca3af] mt-1">
                    <span>New / Under Construction</span><span>30 yrs</span>
                  </div>
                </div>

                {/* Furnishing */}
                <div>
                  <label className="block font-manrope text-sm font-semibold text-[#374151] mb-2.5">
                    Furnishing Status
                  </label>
                  <div className="space-y-2">
                    {FURNISHING_OPTIONS.map(f => (
                      <button
                        key={f}
                        onClick={() => setFurnishing(f)}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-manrope text-sm transition-all ${
                          furnishing === f
                            ? 'bg-[#D4755B] text-white shadow-md'
                            : 'bg-[#FAF8F4] text-[#6b7280] border border-[#e5e0d8] hover:border-[#D4755B] hover:text-[#D4755B]'
                        }`}
                      >
                        <span className="font-medium">{f}</span>
                        {furnishing === f && <CheckCircle2 className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* CTA */}
                <button
                  onClick={calculate}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-[#D4755B] to-[#B86851] hover:from-[#c46a50] hover:to-[#a85e45] disabled:opacity-60 disabled:cursor-not-allowed text-white font-manrope font-bold text-base py-4 rounded-xl transition-all shadow-lg hover:shadow-xl active:scale-[0.98] flex items-center justify-center gap-2.5"
                >
                  {loading
                    ? <><Loader2 className="w-5 h-5 animate-spin" />Calculating…</>
                    : <><Sparkles className="w-5 h-5" />Calculate AI Price</>
                  }
                </button>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════════════
              RIGHT COLUMN — results
          ══════════════════════════════════════════════════ */}
          <div className="lg:col-span-3">

            {/* Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-6 flex gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="font-manrope text-red-700 text-sm">{error}</p>
              </div>
            )}

            {/* Empty state */}
            {!result && !error && !loading && (
              <div className="bg-gradient-to-br from-[#FAF8F4] to-white border-2 border-dashed border-[#e5e0d8] rounded-3xl p-14 text-center">
                <div className="w-20 h-20 bg-[rgba(212,117,91,0.08)] rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <IndianRupee className="w-10 h-10 text-[#D4755B] opacity-50" />
                </div>
                <p className="font-fraunces text-2xl font-bold text-[#221410] mb-2">
                  Your estimate appears here
                </p>
                <p className="font-manrope text-sm text-[#9ca3af] max-w-xs mx-auto leading-relaxed">
                  Select a location and fill in the property details, then click Calculate AI Price
                </p>
                <div className="flex flex-wrap justify-center gap-2 mt-8">
                  {['AI-Powered Valuation', 'Location-Based Pricing', 'Instant Results', '±15% Confidence'].map(f => (
                    <span
                      key={f}
                      className="font-manrope text-xs font-medium text-[#6b7280] bg-white border border-[#e5e0d8] rounded-full px-3 py-1.5"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Loading */}
            {loading && (
              <div className="bg-white border border-[#e5e0d8] rounded-2xl p-16 text-center">
                <div className="w-16 h-16 bg-[rgba(212,117,91,0.08)] rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <Loader2 className="w-8 h-8 text-[#D4755B] animate-spin" />
                </div>
                <p className="font-fraunces text-xl font-bold text-[#221410] mb-1">Running AI model…</p>
                <p className="font-manrope text-sm text-[#9ca3af]">
                  Analysing market data for {resolvedCity}
                </p>
              </div>
            )}

            {/* Results */}
            {result && (
              <div className="space-y-4">

                {/* ── Main price card ── */}
                <div className="relative bg-gradient-to-br from-[#221410] via-[#2d1b12] to-[#3d2318] rounded-2xl p-8 text-white shadow-2xl overflow-hidden">
                  {/* decorative rings */}
                  <div className="pointer-events-none absolute -top-12 -right-12 w-56 h-56 rounded-full bg-white/[0.04]" />
                  <div className="pointer-events-none absolute -bottom-8 -left-8  w-36 h-36 rounded-full bg-[#D4755B]/[0.08]" />

                  <div className="relative">
                    <div className="flex items-start justify-between mb-5">
                      <div>
                        <p className="font-manrope text-white/40 text-[11px] font-semibold uppercase tracking-widest mb-1.5">
                          AI Estimated Market Price
                        </p>
                        <p className="font-fraunces text-5xl font-bold tracking-tight">
                          {result.estimatedPrice}
                        </p>
                        <p className="font-manrope text-white/40 text-sm mt-2">
                          Range: {result.minPriceFormatted} – {result.maxPriceFormatted}
                        </p>
                      </div>
                      <span className={`text-xs font-manrope font-bold px-3 py-1.5 rounded-full border flex-shrink-0 ml-4 ${mStyle.badge}`}>
                        {result.marketLabel}
                      </span>
                    </div>

                    {/* Location line */}
                    {locationLabel && (
                      <div className="flex items-center gap-2.5 bg-white/[0.07] border border-white/10 rounded-xl px-4 py-2.5 mb-5">
                        <MapPin className="w-3.5 h-3.5 text-[#D4755B] flex-shrink-0" />
                        <span className="font-manrope text-sm text-white/70 truncate">{locationLabel}</span>
                      </div>
                    )}

                    {/* Stats row */}
                    <div className="grid grid-cols-3 gap-4 pt-5 border-t border-white/10">
                      <div>
                        <p className="font-manrope text-white/35 text-xs mb-1">Price / sqft</p>
                        <p className="font-manrope font-bold text-lg">₹{result.pricePerSqft.toLocaleString('en-IN')}</p>
                      </div>
                      <div>
                        <p className="font-manrope text-white/35 text-xs mb-1">Configuration</p>
                        <p className="font-manrope font-bold text-lg">{result.bhk}BHK · {result.areaSqft} sqft</p>
                      </div>
                      <div>
                        <p className="font-manrope text-white/35 text-xs mb-1">In Lakhs</p>
                        <p className="font-manrope font-bold text-lg">₹{result.predictedPriceLakhs.toFixed(2)} L</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── Confidence range ── */}
                <div className="bg-white border border-[#e5e0d8] rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-7 h-7 bg-[rgba(212,117,91,0.1)] rounded-lg flex items-center justify-center">
                      <BarChart3 className="w-3.5 h-3.5 text-[#D4755B]" />
                    </div>
                    <p className="font-manrope text-sm font-semibold text-[#374151]">Price Confidence Range</p>
                    <span className="ml-auto font-manrope text-xs text-[#9ca3af] bg-[#FAF8F4] px-2.5 py-1 rounded-lg font-semibold">
                      ± 15%
                    </span>
                  </div>

                  <div className="relative h-4 bg-[#FAF8F4] rounded-full overflow-hidden">
                    <div className={`absolute inset-0 bg-gradient-to-r ${mStyle.bar} opacity-75 rounded-full`} />
                    <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-white rounded-full shadow-md" />
                  </div>

                  <div className="flex justify-between font-manrope text-sm mt-3">
                    <div>
                      <p className="text-[#9ca3af] text-xs mb-0.5">Min</p>
                      <p className="font-semibold text-[#374151]">{result.minPriceFormatted}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[#9ca3af] text-xs mb-0.5">Estimated</p>
                      <p className="font-bold text-[#D4755B]">{result.estimatedPrice}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[#9ca3af] text-xs mb-0.5">Max</p>
                      <p className="font-semibold text-[#374151]">{result.maxPriceFormatted}</p>
                    </div>
                  </div>
                </div>

                {/* ── AI Insight ── */}
                <div className="bg-white border border-[#e5e0d8] rounded-2xl p-6">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="w-8 h-8 bg-[rgba(212,117,91,0.1)] rounded-lg flex items-center justify-center flex-shrink-0">
                      <TrendingUp className="w-4 h-4 text-[#D4755B]" />
                    </div>
                    <h4 className="font-manrope font-bold text-[#221410]">AI Market Insight</h4>
                  </div>
                  <p className="font-manrope text-[#4b5563] text-sm leading-relaxed">{result.insight}</p>
                </div>

                {/* ── Summary row ── */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'City',       value: result.city },
                    { label: 'Furnishing', value: result.furnishing },
                    { label: 'Segment',    value: result.marketLabel },
                  ].map(item => (
                    <div key={item.label} className="bg-[#FAF8F4] border border-[#e5e0d8] rounded-xl p-4 text-center">
                      <p className="font-manrope text-xs text-[#9ca3af] mb-1">{item.label}</p>
                      <p className="font-manrope text-sm font-semibold text-[#221410] leading-tight">{item.value}</p>
                    </div>
                  ))}
                </div>

                {/* Disclaimer */}
                <p className="font-manrope text-xs text-[#9ca3af] text-center px-4 leading-relaxed">
                  Estimates are AI-generated using market knowledge. Actual prices may vary.
                  Use this as a reference, not a formal valuation.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AIPriceCalculator;
