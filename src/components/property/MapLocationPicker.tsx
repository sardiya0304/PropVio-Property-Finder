import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, ExternalLink, Loader2, AlertCircle, X } from 'lucide-react';

interface Coords { lat: number; lon: number }

interface Props {
  value: string;
  onChange: (link: string) => void;
  onAddressFound?: (address: string) => void;
}

function extractCoords(url: string): Coords | null {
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

async function reverseGeocode(lat: number, lon: number): Promise<string | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=14`
    );
    if (!res.ok) return null;
    const d = await res.json();
    const a = d.address ?? {};
    const city = a.city || a.town || a.village || a.county || '';
    const state = a.state || '';
    const parts = [city, state].filter(Boolean);
    return parts.length
      ? parts.join(', ')
      : (d.display_name as string)?.split(',').slice(0, 2).join(',').trim() || null;
  } catch {
    return null;
  }
}

const MapLocationPicker: React.FC<Props> = ({ value, onChange, onAddressFound }) => {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (!value) { setMapReady(false); return; }
    const parsed = extractCoords(value);
    if (parsed) { setCoords(parsed); setMapReady(true); }
    else setMapReady(false);
  }, [value]);

  const applyCoords = async (lat: number, lon: number) => {
    setCoords({ lat, lon });
    setMapReady(true);
    const link = `https://www.google.com/maps/@${lat},${lon},17z`;
    onChange(link);
    if (onAddressFound) {
      const addr = await reverseGeocode(lat, lon);
      if (addr) onAddressFound(addr);
    }
  };

  const handleUseCurrentLocation = () => {
    setGeoError('');
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        applyCoords(pos.coords.latitude, pos.coords.longitude).finally(() =>
          setLocating(false)
        );
      },
      (err) => {
        const msgs: Record<number, string> = {
          1: 'Location access denied. Please allow it in browser settings.',
          2: 'Location unavailable. Check your connection and try again.',
          3: 'Location request timed out. Please try again.',
        };
        setGeoError(msgs[err.code] || 'Could not get location.');
        setLocating(false);
      },
      { timeout: 12000, enableHighAccuracy: true }
    );
  };

  const handleLinkChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    onChange(v);
    const parsed = extractCoords(v);
    if (parsed) { setCoords(parsed); setMapReady(true); setGeoError(''); }
  };

  const handleClear = () => {
    onChange('');
    setCoords(null);
    setMapReady(false);
    setGeoError('');
  };

  const mapSrc = coords ? buildMapSrc(coords.lat, coords.lon) : null;

  return (
    <div className="space-y-3">
      {/* Current location button */}
      <button
        type="button"
        onClick={handleUseCurrentLocation}
        disabled={locating}
        className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D4755B] text-white rounded-xl text-sm font-semibold font-manrope hover:bg-[#B86851] disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm"
      >
        {locating ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Navigation className="w-4 h-4" />
        )}
        {locating ? 'Detecting location…' : 'Use My Current Location'}
      </button>

      {geoError && (
        <div className="flex items-start gap-2 text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm font-manrope">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>{geoError}</span>
        </div>
      )}

      {/* Manual URL input */}
      <div>
        <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">
          Google Maps Link{' '}
          <span className="text-[#6B7280] font-normal">(optional)</span>
        </label>
        <div className="relative flex items-center">
          <MapPin className="absolute left-3 w-4 h-4 text-[#94A3B8] pointer-events-none" />
          <input
            type="url"
            value={value}
            onChange={handleLinkChange}
            placeholder="Paste a Google Maps URL or click the button above…"
            className="w-full pl-10 pr-10 py-2.5 border border-[#E6E0DA] rounded-lg font-manrope text-sm text-[#221410] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#D4755B]/40 focus:border-[#D4755B] transition-all"
          />
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 text-[#94A3B8] hover:text-[#374151] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <p className="text-xs text-[#94A3B8] font-manrope mt-1">
          Supports all formats: standard links, shortened goo.gl, and maps.app.goo.gl links
        </p>
      </div>

      {/* Map preview */}
      {mapReady && mapSrc && (
        <div className="rounded-2xl overflow-hidden border border-[#E6E0DA] shadow-sm">
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#F8F6F6] border-b border-[#E6E0DA]">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#D4755B]" />
              <span className="font-manrope text-sm font-semibold text-[#0F172A]">
                Location Preview
              </span>
              {coords && (
                <span className="font-manrope text-xs text-[#94A3B8]">
                  {coords.lat.toFixed(5)}, {coords.lon.toFixed(5)}
                </span>
              )}
            </div>
            {coords && (
              <a
                href={`https://www.google.com/maps/@${coords.lat},${coords.lon},17z`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-manrope text-xs text-[#D4755B] hover:underline font-medium"
              >
                Open in Google Maps <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          <iframe
            src={mapSrc}
            title="Property Location Map"
            width="100%"
            height="260"
            style={{ border: 0, display: 'block' }}
            loading="lazy"
            allowFullScreen
          />

          <div className="px-4 py-2 bg-[#F8F6F6] border-t border-[#E6E0DA]">
            <p className="font-manrope text-xs text-[#94A3B8]">
              Map © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">OpenStreetMap</a> contributors
            </p>
          </div>
        </div>
      )}

      {/* Placeholder */}
      {!mapReady && (
        <div className="rounded-2xl border-2 border-dashed border-[#E6E0DA] h-36 flex flex-col items-center justify-center gap-2 text-center px-4">
          <MapPin className="w-8 h-8 text-[#D4755B]/30" />
          <p className="font-manrope text-sm text-[#94A3B8]">
            Use the button above or paste a Google Maps link to preview the location on the map
          </p>
        </div>
      )}
    </div>
  );
};

export default MapLocationPicker;
