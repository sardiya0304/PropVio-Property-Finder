import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, BedDouble, Bath, Maximize2, ArrowRight, RefreshCw } from 'lucide-react';
import { propertiesAPI } from '../../services/api';
import { formatPrice } from '../../utils/formatPrice';

interface Property {
  id: number;
  _id?: string;
  title: string;
  location: string;
  price: number;
  image: string[];
  beds: number;
  baths: number;
  sqft: number;
  type: string;
  availability: string;
}

interface Props {
  location: string;
  onChangeLocation: () => void;
}

const RecommendedProperties: React.FC<Props> = ({ location, onChangeLocation }) => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!location) return;
    setLoading(true);
    setError(false);
    propertiesAPI
      .getRecommendations(location, 6)
      .then(({ data }) => {
        // data = full axios response body = { success, data: [...] }
        const raw = data?.data;
        const list: Property[] = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.content)
          ? raw.content  // fallback if backend returns a Page object
          : [];
        setProperties(list);
      })
      .catch((err) => {
        console.error('[RecommendedProperties] API error:', err);
        setError(true);
      })
      .finally(() => setLoading(false));
  }, [location]);

  return (
    <section className="py-16 px-4 bg-white">
      <div className="max-w-[1280px] mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-1 h-5 bg-[#D4755B] rounded-full" />
              <span className="font-manrope text-sm font-semibold text-[#D4755B] uppercase tracking-wider">
                Recommended For You
              </span>
            </div>
            <h2 className="font-syne text-3xl font-bold text-[#0F172A]">
              Properties near{' '}
              <span className="text-[#D4755B]">{location}</span>
            </h2>
            <p className="font-manrope text-sm text-[#64748B] mt-1">
              Based on your preferred location
              <button
                onClick={onChangeLocation}
                className="ml-2 text-[#D4755B] hover:underline font-medium"
              >
                Change location
              </button>
            </p>
          </div>
          <Link
            to={`/properties?location=${encodeURIComponent(location)}`}
            className="inline-flex items-center gap-2 font-manrope text-sm font-semibold text-[#D4755B] hover:gap-3 transition-all"
          >
            Browse all in {location} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="rounded-2xl bg-[#F8F6F6] animate-pulse h-72" />
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="text-center py-10">
            <p className="font-manrope text-sm text-[#64748B] mb-3">
              Could not load recommendations.
            </p>
            <button
              onClick={() => { setError(false); setLoading(true); }}
              className="inline-flex items-center gap-2 text-[#D4755B] text-sm font-manrope hover:underline"
            >
              <RefreshCw className="w-4 h-4" /> Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && properties.length === 0 && (
          <div className="text-center py-14 bg-[#F8F6F6] rounded-2xl">
            <div className="text-4xl mb-3">🏙️</div>
            <p className="font-syne font-bold text-[#0F172A] text-lg mb-1">
              No listings found in {location}
            </p>
            <p className="font-manrope text-sm text-[#64748B] mb-4">
              We don't have any properties there yet. Try a nearby city or browse all listings.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={onChangeLocation}
                className="px-5 py-2.5 bg-[#D4755B] text-white rounded-xl font-manrope text-sm font-semibold hover:bg-[#B86851] transition-colors"
              >
                Change location
              </button>
              <Link
                to="/properties"
                className="px-5 py-2.5 border border-[#E6E0DA] text-[#374151] rounded-xl font-manrope text-sm hover:bg-white transition-colors"
              >
                Browse all properties
              </Link>
            </div>
          </div>
        )}

        {/* Cards */}
        {!loading && !error && properties.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((p) => {
              const propId = p._id ?? String(p.id);
              return (
                <Link
                  key={propId}
                  to={`/property/${propId}`}
                  className="group bg-white border border-[#E6E0DA] rounded-2xl overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
                >
                  {/* Image */}
                  <div className="relative h-52 bg-[#F8F6F6] overflow-hidden">
                    {p.image?.[0] ? (
                      <img
                        src={p.image[0]}
                        alt={p.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <MapPin className="w-10 h-10 text-[#E6E0DA]" />
                      </div>
                    )}
                    <div className="absolute top-3 left-3 flex gap-1.5">
                      <span className="px-2.5 py-1 bg-[#0F172A]/80 text-white text-xs font-semibold rounded-full backdrop-blur-sm capitalize">
                        {p.type}
                      </span>
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full backdrop-blur-sm ${
                        p.availability === 'rent'
                          ? 'bg-blue-600/80 text-white'
                          : 'bg-[#D4755B]/80 text-white'
                      }`}>
                        {p.availability === 'rent' ? 'For Rent' : 'For Sale'}
                      </span>
                    </div>
                    {/* "Near you" badge */}
                    <div className="absolute top-3 right-3 bg-[#D4755B] text-white text-xs px-2.5 py-1 rounded-full font-manrope font-semibold">
                      📍 Near you
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-5">
                    <h3 className="font-syne font-bold text-[#0F172A] text-base mb-1 line-clamp-1 group-hover:text-[#D4755B] transition-colors">
                      {p.title}
                    </h3>
                    <div className="flex items-center gap-1 text-[#64748B] text-xs mb-3">
                      <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="line-clamp-1">{p.location}</span>
                    </div>

                    {/* Specs */}
                    <div className="flex items-center gap-4 text-xs text-[#64748B] mb-4">
                      <span className="flex items-center gap-1">
                        <BedDouble className="w-3.5 h-3.5 text-[#D4755B]" /> {p.beds} Beds
                      </span>
                      <span className="flex items-center gap-1">
                        <Bath className="w-3.5 h-3.5 text-[#D4755B]" /> {p.baths} Baths
                      </span>
                      <span className="flex items-center gap-1">
                        <Maximize2 className="w-3.5 h-3.5 text-[#D4755B]" /> {p.sqft} sqft
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#F1F5F9]">
                      <span className="font-syne font-bold text-[#D4755B] text-lg">
                        {formatPrice(p.price)}
                      </span>
                      <span className="font-manrope text-xs text-[#D4755B] font-semibold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                        View <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default RecommendedProperties;
