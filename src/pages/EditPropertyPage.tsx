import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { propertiesAPI, userListingsAPI } from '../services/api';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import MapLocationPicker from '../components/property/MapLocationPicker';
import { X, Upload, ArrowLeft, Loader2 } from 'lucide-react';

const PROPERTY_TYPES = ['Flat', 'House', 'Villa', 'Plot', 'Penthouse', 'Studio', 'Commercial'];
const AVAILABILITY_OPTIONS = ['For Sale', 'For Rent'];
const AMENITIES_LIST = [
  'Parking', 'Swimming Pool', 'Gym', 'Security', 'Power Backup',
  'Lift', 'Garden', 'Club House', 'CCTV', 'Intercom',
  'Rainwater Harvesting', 'Gated Community', 'Children Play Area',
  'Jogging Track', 'Basketball Court',
];

const inputClass =
  'w-full border border-[#E6E0DA] rounded-lg px-4 py-2.5 font-manrope text-sm text-[#221410] focus:outline-none focus:ring-2 focus:ring-[#D4755B]/40 focus:border-[#D4755B]';

interface FormState {
  title: string;
  type: string;
  availability: string;
  location: string;
  price: string;
  beds: string;
  baths: string;
  sqft: string;
  description: string;
  phone: string;
  googleMapLink: string;
}

const EditPropertyPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const [form, setForm] = useState<FormState>({
    title: '', type: 'Flat', availability: 'For Sale',
    location: '', price: '', beds: '', baths: '',
    sqft: '', description: '', phone: '', googleMapLink: '',
  });
  const [amenities, setAmenities] = useState<string[]>([]);

  // Existing images (CDN URLs already saved in DB)
  const [keptImages, setKeptImages] = useState<string[]>([]);
  // New files the user has selected to upload
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [newPreviews, setNewPreviews] = useState<string[]>([]);

  const [submitting, setSubmitting] = useState(false);

  // Auth guard
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast.error('Please sign in to edit your listing.');
      navigate('/signin', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  // Fetch existing property
  const fetchProperty = useCallback(async () => {
    if (!id) return;
    setFetching(true);
    setFetchError('');
    try {
      const { data } = await propertiesAPI.getById(id);
      const p = data?.data;
      if (!p) { setFetchError('Property not found.'); return; }

      // Map DB values → form display values
      const typeMap: Record<string, string> = {
        flat: 'Flat', house: 'House', villa: 'Villa', plot: 'Plot',
        penthouse: 'Penthouse', studio: 'Studio', commercial: 'Commercial', apartment: 'Flat',
      };
      const availMap: Record<string, string> = { buy: 'For Sale', rent: 'For Rent' };

      setForm({
        title:         p.title ?? '',
        type:          typeMap[(p.type ?? '').toLowerCase()] ?? 'Flat',
        availability:  availMap[(p.availability ?? '').toLowerCase()] ?? 'For Sale',
        location:      p.location ?? '',
        price:         String(p.price ?? ''),
        beds:          String(p.beds ?? ''),
        baths:         String(p.baths ?? ''),
        sqft:          String(p.sqft ?? ''),
        description:   p.description ?? '',
        phone:         p.phone ?? '',
        googleMapLink: p.googleMapLink ?? '',
      });

      // Parse amenities (may arrive as JSON string or array)
      let amen: string[] = [];
      if (Array.isArray(p.amenities)) {
        amen = p.amenities.length === 1 && typeof p.amenities[0] === 'string' && p.amenities[0].startsWith('[')
          ? JSON.parse(p.amenities[0])
          : p.amenities;
      }
      setAmenities(amen);

      // Existing image URLs
      setKeptImages(Array.isArray(p.image) ? p.image : []);
    } catch (err: any) {
      const msg = err.response?.status === 403
        ? "You can only edit your own listings."
        : 'Failed to load property. Please try again.';
      setFetchError(msg);
    } finally {
      setFetching(false);
    }
  }, [id]);

  useEffect(() => {
    if (isAuthenticated) fetchProperty();
  }, [isAuthenticated, fetchProperty]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const toggleAmenity = (a: string) =>
    setAmenities((prev) => prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]);

  const totalImages = keptImages.length + newFiles.length;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const canAdd = 4 - totalImages;
    if (canAdd <= 0) { toast.error('Maximum 4 images total.'); return; }
    const allowed = files.slice(0, canAdd);
    setNewFiles((prev) => [...prev, ...allowed]);
    setNewPreviews((prev) => [...prev, ...allowed.map((f) => URL.createObjectURL(f))]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeKept = (idx: number) =>
    setKeptImages((prev) => prev.filter((_, i) => i !== idx));

  const removeNew = (idx: number) => {
    URL.revokeObjectURL(newPreviews[idx]);
    setNewFiles((prev) => prev.filter((_, i) => i !== idx));
    setNewPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    const availMap: Record<string, string> = { 'For Sale': 'buy', 'For Rent': 'rent' };
    setSubmitting(true);
    try {
      // Upload any new images
      let uploadedUrls: string[] = [];
      if (newFiles.length > 0) {
        toast.loading('Uploading images…', { id: 'img-up' });
        uploadedUrls = await userListingsAPI.uploadImages(newFiles);
        toast.dismiss('img-up');
        if (uploadedUrls.length === 0) {
          toast.error('Image upload failed. Please try again.');
          setSubmitting(false);
          return;
        }
      }

      const imageUrls = [...keptImages, ...uploadedUrls];

      const payload = {
        title:         form.title,
        type:          form.type.toLowerCase(),
        availability:  availMap[form.availability] ?? form.availability.toLowerCase(),
        location:      form.location,
        price:         parseFloat(form.price),
        beds:          parseInt(form.beds, 10),
        baths:         parseInt(form.baths, 10),
        sqft:          parseFloat(form.sqft),
        description:   form.description,
        phone:         form.phone,
        googleMapLink: form.googleMapLink,
        amenities,
        imageUrls,
      };

      await userListingsAPI.update(id, payload);
      toast.success('Listing updated! It will be reviewed before going live again.');
      navigate('/my-listings');
    } catch (err: any) {
      toast.dismiss('img-up');
      const msg = err.response?.data?.message || 'Failed to update listing. Please try again.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Loading state ──────────────────────────────────────────

  if (isLoading || fetching) {
    return (
      <div className="min-h-screen bg-[#FAF8F4]">
        <Navbar />
        <div className="flex items-center justify-center py-32 gap-3">
          <Loader2 className="w-8 h-8 text-[#D4755B] animate-spin" />
          <span className="font-manrope text-[#6B7280]">Loading listing…</span>
        </div>
        <Footer />
      </div>
    );
  }

  // ── Fetch error ────────────────────────────────────────────

  if (fetchError) {
    return (
      <div className="min-h-screen bg-[#FAF8F4]">
        <Navbar />
        <div className="max-w-lg mx-auto px-4 py-28 text-center">
          <p className="font-manrope text-lg text-[#374151] mb-6">{fetchError}</p>
          <Link to="/my-listings" className="inline-flex items-center gap-2 bg-[#D4755B] text-white font-manrope font-semibold px-6 py-3 rounded-xl hover:bg-[#B86851] transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to My Listings
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  // ── Main form ──────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#FAF8F4]">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        {/* Header */}
        <div className="mb-8">
          <Link to="/my-listings" className="inline-flex items-center gap-1.5 font-manrope text-sm text-[#6B7280] hover:text-[#D4755B] transition-colors mb-4">
            <ArrowLeft className="w-4 h-4" /> Back to My Listings
          </Link>
          <h1 className="font-fraunces text-4xl font-bold text-[#221410] mb-2">Edit Listing</h1>
          <p className="font-manrope text-[#6B7280]">
            Update your property details. Changes will be reviewed before going live.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">

          {/* ── Basic info ── */}
          <section className="bg-white border border-[#E6E0DA] rounded-2xl p-6 space-y-5">
            <h2 className="font-fraunces text-xl font-semibold text-[#221410]">Basic Information</h2>

            <div>
              <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">
                Title <span className="text-red-500">*</span>
              </label>
              <input name="title" value={form.title} onChange={handleChange} required
                placeholder="e.g. Spacious 3 BHK in Vijay Nagar, Indore"
                className={inputClass} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">
                  Property Type <span className="text-red-500">*</span>
                </label>
                <select name="type" value={form.type} onChange={handleChange} required className={`${inputClass} bg-white`}>
                  {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">
                  Listing For <span className="text-red-500">*</span>
                </label>
                <select name="availability" value={form.availability} onChange={handleChange} required className={`${inputClass} bg-white`}>
                  {AVAILABILITY_OPTIONS.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">
                Full Address / Location <span className="text-red-500">*</span>
              </label>
              <input name="location" value={form.location} onChange={handleChange} required
                placeholder="e.g. 45, Vijay Nagar, Indore, Madhya Pradesh"
                className={inputClass} />
            </div>
          </section>

          {/* ── Price & specs ── */}
          <section className="bg-white border border-[#E6E0DA] rounded-2xl p-6 space-y-5">
            <h2 className="font-fraunces text-xl font-semibold text-[#221410]">Price &amp; Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">Price (₹) <span className="text-red-500">*</span></label>
                <input name="price" type="number" value={form.price} onChange={handleChange} required min="1" className={inputClass} />
              </div>
              <div>
                <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">Area (sqft) <span className="text-red-500">*</span></label>
                <input name="sqft" type="number" value={form.sqft} onChange={handleChange} required min="1" className={inputClass} />
              </div>
              <div>
                <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">Bedrooms <span className="text-red-500">*</span></label>
                <input name="beds" type="number" value={form.beds} onChange={handleChange} required min="0" className={inputClass} />
              </div>
              <div>
                <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">Bathrooms <span className="text-red-500">*</span></label>
                <input name="baths" type="number" value={form.baths} onChange={handleChange} required min="0" className={inputClass} />
              </div>
            </div>
          </section>

          {/* ── Description & contact ── */}
          <section className="bg-white border border-[#E6E0DA] rounded-2xl p-6 space-y-5">
            <h2 className="font-fraunces text-xl font-semibold text-[#221410]">Description &amp; Contact</h2>
            <div>
              <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">Description <span className="text-red-500">*</span></label>
              <textarea name="description" value={form.description} onChange={handleChange} required rows={4}
                className={`${inputClass} resize-none`} />
            </div>
            <div>
              <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">Contact Phone <span className="text-red-500">*</span></label>
              <input name="phone" value={form.phone} onChange={handleChange} required className={inputClass} />
            </div>
            <div>
              <MapLocationPicker
                value={form.googleMapLink}
                onChange={(link) => setForm((prev) => ({ ...prev, googleMapLink: link }))}
                onAddressFound={(addr) => {
                  if (!form.location) setForm((prev) => ({ ...prev, location: addr }));
                }}
              />
            </div>
          </section>

          {/* ── Amenities ── */}
          <section className="bg-white border border-[#E6E0DA] rounded-2xl p-6">
            <h2 className="font-fraunces text-xl font-semibold text-[#221410] mb-4">Amenities</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {AMENITIES_LIST.map((amenity) => {
                const checked = amenities.includes(amenity);
                return (
                  <label key={amenity}
                    className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors select-none ${
                      checked ? 'border-[#D4755B] bg-[#FDF3EF] text-[#D4755B]' : 'border-[#E6E0DA] text-[#374151] hover:border-[#D4755B]/50'
                    }`}
                  >
                    <input type="checkbox" checked={checked} onChange={() => toggleAmenity(amenity)} className="sr-only" />
                    <span className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${checked ? 'bg-[#D4755B] border-[#D4755B]' : 'border-[#D1D5DB]'}`}>
                      {checked && <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>}
                    </span>
                    <span className="font-manrope text-sm">{amenity}</span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* ── Images ── */}
          <section className="bg-white border border-[#E6E0DA] rounded-2xl p-6">
            <h2 className="font-fraunces text-xl font-semibold text-[#221410] mb-1">Property Images</h2>
            <p className="font-manrope text-sm text-[#6B7280] mb-4">
              {totalImages}/4 images · Remove existing or add new ones below
            </p>

            {/* Existing images */}
            {keptImages.length > 0 && (
              <div className="mb-3">
                <p className="font-manrope text-xs font-medium text-[#6B7280] uppercase tracking-wide mb-2">Current Images</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {keptImages.map((url, i) => (
                    <div key={i} className="relative group rounded-xl overflow-hidden aspect-square border border-[#E6E0DA]">
                      <img src={url} alt={`Image ${i + 1}`} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button type="button" onClick={() => removeKept(i)}
                          className="p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="absolute bottom-1 left-1 bg-black/60 text-white text-xs px-1.5 py-0.5 rounded-md font-manrope">Saved</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* New image uploads */}
            {newPreviews.length > 0 && (
              <div className="mb-3">
                <p className="font-manrope text-xs font-medium text-[#6B7280] uppercase tracking-wide mb-2">New Images</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {newPreviews.map((url, i) => (
                    <div key={i} className="relative group rounded-xl overflow-hidden aspect-square border border-[#D4755B]/40">
                      <img src={url} alt={`New ${i + 1}`} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button type="button" onClick={() => removeNew(i)}
                          className="p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="absolute bottom-1 left-1 bg-[#D4755B]/90 text-white text-xs px-1.5 py-0.5 rounded-md font-manrope">New</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Upload zone */}
            {totalImages < 4 && (
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-[#E6E0DA] rounded-xl cursor-pointer bg-[#FAF8F4] hover:border-[#D4755B] hover:bg-[#FDF3EF] transition-all group">
                <Upload className="w-6 h-6 text-[#9CA3AF] group-hover:text-[#D4755B] mb-1.5 transition-colors" />
                <span className="font-manrope text-sm text-[#6B7280] group-hover:text-[#D4755B] transition-colors">
                  Click to add images ({4 - totalImages} remaining)
                </span>
                <input ref={fileInputRef} type="file" multiple accept="image/*" onChange={handleImageChange} className="sr-only" />
              </label>
            )}
          </section>

          {/* ── Submit ── */}
          <div className="flex gap-3">
            <Link to="/my-listings"
              className="flex-1 text-center py-3.5 border border-[#E6E0DA] rounded-xl font-manrope font-semibold text-[#374151] hover:bg-[#F3EDE8] transition-colors">
              Cancel
            </Link>
            <button type="submit" disabled={submitting}
              className="flex-2 flex-1 flex items-center justify-center gap-2 py-3.5 bg-[#D4755B] text-white rounded-xl font-manrope font-semibold hover:bg-[#B86851] disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm">
              {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving changes…</> : 'Save Changes'}
            </button>
          </div>

        </form>
      </div>
      <Footer />
    </div>
  );
};

export default EditPropertyPage;
