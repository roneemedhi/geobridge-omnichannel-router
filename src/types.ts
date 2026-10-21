export type StoreCategory =
  | 'Home Decor'
  | 'Furniture'
  | 'Lighting'
  | 'Furnishings'
  | 'Storage';

export type OperationalStatus = 'open' | 'closing' | 'closed' | 'busy';

export interface ReviewBreakdown {
  five: number;
  four: number;
  three: number;
  two: number;
  one: number;
}

export interface Store {
  id: string;
  name: string;
  chain: string;
  category: StoreCategory;
  rating: number;
  reviewCount: number;
  reviewBreakdown: ReviewBreakdown;
  address: string;
  area: string;
  city: string;
  phone: string;
  hours: { open: string; close: string }[];
  status: OperationalStatus;
  tags: string[];
  // Blueprint-style coordinates on a normalized 0..100 map grid.
  grid: { x: number; y: number };
  // Delivery zone polygon footprint (normalized 0..100).
  zone: { x: number; y: number }[];
  // Operational health KPIs
  kpis: {
    fulfillmentRate: number;
    avgDispatch: number; // minutes
    onTimeDelivery: number; // percent
    inventoryHealth: number; // percent
    staffOnDuty: number;
    openTickets: number;
  };
  // Delivery route polyline from store to a central distribution node.
  route: { x: number; y: number }[];
  distanceKm: number;
  etaMin: number;
  featured?: boolean;
}
