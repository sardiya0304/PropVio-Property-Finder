import { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, ExternalLink, Loader2, AlertCircle, X } from 'lucide-react';

/** Extract lat/lon from any known Google Maps URL format */
function extractCoords(url) {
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

/** Build an OSM embed URL that shows a marker at lat/lon */
function buildMapSrc(lat, lon, zoom = 0.008) {
  return (
    `https://www.openstreetmap.org/export/embed.html` +
    `?bbox=${lon - zoom},${lat - zoom},${lon + zoom},${lat + zoom}` +
    `&layer=mapnik&marker=${lat},${lon}`
  );
}

/** Reverse-geocode with Nominatim → returns a short city-level address */
async function reverseGeocode(lat, lon) {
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
    return parts.length ? parts.join(', ') : d.display_name?.split(',').slice(0, 2).join(',').trim() || null;
  } catch {
    return null;
  }
}

/**
 * MapLocationPicker
 *
 * Props:
 *   value          – current googleMapLink string
 *   onChange       – called with new googleMapLink string
 *   onAddressFound – optional callback called with the reverse-geocoded address string
 */
const MapLocationPicker = ({ value = '', onChange, onAddressFound }) => {
  const [coords, setCoords] = useState(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [mapReady, setMapReady] = useState(false);
  const iframeRef = useRef(null);

  // Parse coords whenever the external value changes (e.g. pre-filled on edit)
  useEffect(() => {
    const parsed = extractCoords(value);
    if (parsed) {
      setCoords(parsed);
      setMapReady(true);
    } else {
      setMapReady(false);
    }
  }, [value]);

  const applyCoords = async (lat, lon) => {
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
        const { latitude: lat, longitude: lon } = pos.coords;
        applyCoords(lat, lon).finally(() => setLocating(false));
      },
      (err) => {
        const msgs = {
          1: 'Location access denied. Please allow it in browser settings.',
          2: 'Location unavailable. Check your connection and try again.',
          3: 'Location request timed out. Try again.',
        };
        setGeoError(msgs[err.code] || 'Could not get location.');
        setLocating(false);
      },
      { timeout: 12000, enableHighAccuracy: true }
    );
  };

  const handleLinkChange = (e) => {
    const v = e.target.value;
    onChange(v);
    const parsed = extractCoords(v);
    if (parsed) {
      setCoords(parsed);
      setMapReady(true);
      setGeoError('');
    }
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
      {/* Use Current Location button */}
      <button
        type="button"
        onClick={handleUseCurrentLocation}
        disabled={locating}
        className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D4755B] text-white rounded-xl text-sm font-semibold hover:bg-[#B86851] disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm"
      >
        {locating ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Navigation className="w-4 h-4" />
        )}
        {locating ? 'Detecting location…' : 'Use My Current Location'}
      </button>

      {/* Error message */}
      {geoError && (
        <div className="flex items-start gap-2 text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>{geoError}</span>
        </div>
      )}

      {/* Manual Google Maps link input */}
      <div>
        <label className="block text-sm font-semibold text-[#1C1B1A] mb-1.5">
          Google Maps Link <span className="text-[#9CA3AF] font-normal">(optional)</span>
        </label>
        <div className="relative flex items-center">
          <MapPin className="absolute left-3 w-4 h-4 text-[#9CA3AF] pointer-events-none" />
          <input
            type="url"
            value={value}
            onChange={handleLinkChange}
            placeholder="Paste a Google Maps URL or use the button above…"
            className="w-full pl-10 pr-10 py-3 bg-white border border-[#E6D5C3] rounded-xl text-[#1C1B1A] placeholder-[#9CA3AF] text-sm outline-none focus:border-[#D4755B] focus:ring-2 focus:ring-[#D4755B]/15 transition-all"
          />
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 text-[#9CA3AF] hover:text-[#1C1B1A] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <p className="text-xs text-[#9CA3AF] mt-1.5">
          Supports all formats: standard links, shortened goo.gl links, and maps.app.goo.gl links
        </p>
      </div>

      {/* Map preview */}
      {mapReady && mapSrc && (
        <div className="rounded-2xl overflow-hidden border border-[#E6D5C3] shadow-sm">
          {/* Header bar */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#FAF8F4] border-b border-[#E6D5C3]">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1C1B1A]">
              <MapPin className="w-4 h-4 text-[#D4755B]" />
              Location Preview
              {coords && (
                <span className="text-xs font-normal text-[#9CA3AF] ml-1">
                  {coords.lat.toFixed(5)}, {coords.lon.toFixed(5)}
                </span>
              )}
            </div>
            {coords && (
              <a
                href={`https://www.google.com/maps/@${coords.lat},${coords.lon},17z`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-[#D4755B] hover:underline font-medium"
              >
                Open in Google Maps <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {/* OSM Map iframe */}
          <iframe
            ref={iframeRef}
            src={mapSrc}
            title="Property Location Map"
            width="100%"
            height="280"
            style={{ border: 0, display: 'block' }}
            loading="lazy"
            allowFullScreen
          />

          {/* Footer */}
          <div className="px-4 py-2 bg-[#FAF8F4] border-t border-[#E6D5C3]">
            <p className="text-xs text-[#9CA3AF]">
              Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">OpenStreetMap</a> contributors
            </p>
          </div>
        </div>
      )}

      {/* Placeholder when no location set */}
      {!mapReady && (
        <div className="rounded-2xl border-2 border-dashed border-[#E6D5C3] bg-[#FAF8F4] h-40 flex flex-col items-center justify-center gap-2 text-center px-4">
          <MapPin className="w-8 h-8 text-[#D4755B]/40" />
          <p className="text-sm text-[#9CA3AF]">
            Use the button above or paste a Google Maps link to preview the location
          </p>
        </div>
      )}
    </div>
  );
};

export default MapLocationPicker;
