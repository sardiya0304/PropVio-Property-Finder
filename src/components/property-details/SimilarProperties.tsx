import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, MapPin, ArrowRight, Home } from 'lucide-react';
import { propertiesAPI } from '../../services/api';
import { formatPrice } from '../../utils/formatPrice';

interface Property {
  id: number;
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
  currentId: string;
  city: string;
}

// ── Skeleton card ─────────────────────────────────────────────────────────────

const SkeletonCard: React.FC = () => (
  <div className="bg-white border border-[#E6E0DA] rounded-2xl overflow-hidden animate-pulse">
    <div className="aspect-[4/3] bg-[#e5e0d8]" />
    <div className="p-5 space-y-3">
      <div className="h-5 bg-[#e5e0d8] rounded-lg w-1/3" />
      <div className="h-4 bg-[#e5e0d8] rounded-lg w-3/4" />
      <div className="h-3 bg-[#e5e0d8] rounded-lg w-1/2" />
      <div className="flex gap-4 pt-2">
        <div className="h-3 bg-[#e5e0d8] rounded w-16" />
        <div className="h-3 bg-[#e5e0d8] rounded w-16" />
        <div className="h-3 bg-[#e5e0d8] rounded w-16" />
      </div>
      <div className="h-9 bg-[#e5e0d8] rounded-xl mt-2" />
    </div>
  </div>
);

// ── Mini property card (matches PropertyCard style) ───────────────────────────

const SimilarCard: React.FC<{ property: Property }> = ({ property }) => {
  const [fav, setFav] = useState(false);
  const img = property.image?.[0] || '';
  const badge = property.availability?.toLowerCase() === 'rent' ? 'FOR RENT' : 'FOR SALE';

  return (
    <Link to={`/property/${property.id}`} className="block group">
      <div className="bg-white border border-[#E6E0DA] rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300">

        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden">
          {img ? (
            <img
              src={img}
              alt={property.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-[#FAF8F4] flex items-center justify-center">
              <Home className="w-10 h-10 text-[#D4755B]/30" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-transparent h-20" />

          {/* Badge */}
          <div className={`absolute top-3 left-3 px-2.5 py-1 rounded text-white font-space-mono text-xs font-bold shadow-md ${
            badge === 'FOR RENT' ? 'bg-blue-500' : 'bg-[#D4755B]'
          }`}>
            {badge}
          </div>

          {/* AI chip */}
          <div className="absolute top-3 right-10 bg-black/60 backdrop-blur-sm border border-white/20 rounded-full px-2.5 py-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#D4755B]" />
            <span className="font-manrope text-[10px] font-semibold text-white">AI Pick</span>
          </div>

          {/* Fav button */}
          <button
            onClick={e => { e.preventDefault(); setFav(!fav); }}
            className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-all shadow-md"
          >
            <span className={`material-icons text-lg transition-colors ${fav ? 'text-[#D4755B]' : 'text-[#6B7280]'}`}>
              {fav ? 'favorite' : 'favorite_border'}
            </span>
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          <p className="font-space-mono font-bold text-xl text-[#D4755B] mb-1">
            {formatPrice(property.price)}
          </p>
          <h3 className="font-syne font-semibold text-[#221410] text-sm leading-tight mb-1.5 line-clamp-2">
            {property.title}
          </h3>
          <div className="flex items-center gap-1 mb-3">
            <MapPin className="w-3.5 h-3.5 text-[#D4755B] flex-shrink-0" />
            <span className="font-manrope text-xs text-[#6B7280] line-clamp-1">{property.location}</span>
          </div>

          {/* Specs */}
          <div className="flex items-center gap-3 pb-3 border-b border-[#E6E0DA] text-xs font-manrope text-[#6B7280]">
            <span className="flex items-center gap-1">
              <span className="material-icons text-sm text-[#9ca3af]">bed</span>{property.beds} Beds
            </span>
            <span className="flex items-center gap-1">
              <span className="material-icons text-sm text-[#9ca3af]">bathtub</span>{property.baths} Baths
            </span>
            <span className="flex items-center gap-1">
              <span className="material-icons text-sm text-[#9ca3af]">square_foot</span>
              {property.sqft?.toLocaleString()} sqft
            </span>
          </div>

          <button className="w-full mt-3 border border-[#D4755B] text-[#D4755B] font-manrope font-bold text-sm py-2 rounded-xl hover:bg-[#D4755B] hover:text-white transition-all">
            View Details
          </button>
        </div>
      </div>
    </Link>
  );
};

// ── Main section ──────────────────────────────────────────────────────────────

const SimilarProperties: React.FC<Props> = ({ location, currentId, city }) => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    if (!location) return;
    setLoading(true);

    propertiesAPI
      .getRecommendations(city || location, 7)
      .then(res => {
        const all: Property[] = res.data?.data ?? [];
        // exclude the currently viewed property
        setProperties(all.filter(p => String(p.id) !== String(currentId)).slice(0, 6));
      })
      .catch(() => setProperties([]))
      .finally(() => setLoading(false));
  }, [location, currentId, city]);

  // don't render section at all when there's nothing
  if (!loading && properties.length === 0) return null;

  return (
    <section className="bg-[#FAF8F4] py-16 border-t border-[#E6E0DA]">
      <div className="max-w-[1280px] mx-auto px-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 bg-[rgba(212,117,91,0.1)] border border-[rgba(212,117,91,0.25)] rounded-full px-4 py-1.5 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#D4755B]" />
              <span className="font-manrope text-xs font-bold text-[#D4755B] uppercase tracking-widest">
                AI Recommendation
              </span>
            </div>
            <h2 className="font-fraunces text-3xl font-bold text-[#221410] mb-1">
              Similar Properties Nearby
            </h2>
            <p className="font-manrope text-[#6b7280] text-sm flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#D4755B]" />
              Based on location · <span className="font-semibold text-[#374151]">{city}</span>
            </p>
          </div>

          <Link
            to={`/properties?location=${encodeURIComponent(city)}`}
            className="flex-shrink-0 inline-flex items-center gap-2 font-manrope font-semibold text-sm text-[#D4755B] hover:text-[#B86851] transition-colors group"
          >
            View all in {city}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map(p => (
              <SimilarCard key={p.id} property={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default SimilarProperties;
