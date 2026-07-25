export interface ScrapedProperty {
  building_name: string;
  builder_name?: string;
  property_type: string;
  bhk_config?: string;
  location_address: string;
  price: string;
  price_per_sqft?: string;
  description: string;
  amenities: string[];
  area_sqft: string;
  floor_number?: string;
  total_floors?: string;
  possession_status?: string;
  rera_number?: string;
  parking?: string;
  property_url?: string;
  source?: string;
  facing_direction?: string;
  nearby_landmarks?: string[];
}

export interface PropertyOverview {
  name: string;
  price: string;
  area: string;
  location: string;
  highlight: string;
  match_score?: number | null;
  one_line_insight?: string;
  red_flags?: (string | { flag: string; severity: 'critical' | 'medium' | 'low' })[];
  value_verdict?: 'good_deal' | 'fair' | 'overpriced' | null;
}

export interface PropertyAnalysis {
  overview: PropertyOverview[];
  best_value: { name: string; reason: string } | null;
  recommendations: string[];
  error?: string;
}

export interface LocationData {
  location: string;
  price_per_sqft: string;
  percent_increase: string;
  rental_yield: string;
}

export interface TrendDetail {
  location: string;
  price_per_sqft: string;
  yearly_change_pct: string;
  rental_yield_pct: string;
  outlook: string;
}

export interface LocationAnalysis {
  trends: TrendDetail[];
  top_appreciation: { location: string; reason: string } | null;
  best_rental_yield: { location: string; reason: string } | null;
  investment_tips: string[];
  error?: string;
}

export interface SearchParams {
  city: string;
  locality: string;
  bhk: string;
  possession: string;
  maxBudget: number;
  propertyType: string;
  category: string;
}
