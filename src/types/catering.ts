export type Language = 'ru' | 'kk';

export type EventCategory = 'buffet' | 'coffee_break' | 'celebration' | 'corporate';

export type BuffetSubcategory =
  | 'canapes'
  | 'cold_appetizers'
  | 'desserts'
  | 'drinks'
  | 'fruit_compositions'
  | 'buffet_decor'
  | 'waiter_service';

export type OrderStatus =
  | 'new'
  | 'reviewing'
  | 'negotiation'
  | 'confirmed'
  | 'completed'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'paid' | 'refunded' | 'failed';
export type PaymentMethod = 'kaspi' | 'card' | 'cash' | 'transfer';

export interface UserProfile {
  id: string;
  email: string | null;
  full_name: string;
  phone: string | null;
  role: 'admin' | 'manager' | 'customer';
  is_active: boolean;
}

export interface CustomerRecord {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  notes: string | null;
  created_at: string;
}

export interface EmployeeRecord {
  id: string;
  full_name: string;
  role_title_ru: string;
  role_title_kk: string;
  phone: string;
  is_active: boolean;
  hired_at: string;
}

export interface PaymentRecord {
  id: string;
  order_id: string;
  order_number?: string;
  amount_kzt: number;
  method: PaymentMethod;
  status: PaymentStatus;
  reference_code?: string | null;
  paid_at?: string | null;
  notes?: string | null;
  created_at: string;
}

export type BuffetMenuGroup =
  | 'canapes'
  | 'mini_sandwiches'
  | 'meat_cheese'
  | 'fruits'
  | 'salads'
  | 'pastries'
  | 'desserts'
  | 'hot_appetizers'
  | 'drinks';

export interface MenuItem {
  id: string;
  category_id?: string;
  slug: string;
  category: EventCategory | 'national' | 'desserts' | 'drinks';
  name_ru: string;
  name_kk: string;
  description_ru: string;
  description_kk: string;
  ingredients_ru?: string[];
  ingredients_kk?: string[];
  price_kzt: number;
  weight_grams: number;
  min_order_qty: number;
  portion_per_guest?: number;
  auto_select_enabled?: boolean;
  buffet_group?: BuffetMenuGroup;
  is_halal: boolean;
  is_featured: boolean;
  is_available: boolean;
  image_url: string;
  created_at?: string;
}

export interface ServicePackage {
  id: string;
  event_type_id?: string;
  slug: string;
  event_type: EventCategory;
  subcategory: BuffetSubcategory | string;
  title_ru: string;
  title_kk: string;
  description_ru: string;
  description_kk: string;
  ingredients_ru?: string[];
  ingredients_kk?: string[];
  price_kzt: number;
  price_unit_ru: string;
  price_unit_kk: string;
  min_order_ru: string;
  min_order_kk: string;
  highlights_ru: string[];
  highlights_kk: string[];
  image_url: string;
  is_active: boolean;
  sort_order: number;
}

export interface GalleryItem {
  id: string;
  event_type_id?: string;
  title_ru: string;
  title_kk: string;
  category: EventCategory;
  event_location_ru: string;
  event_location_kk: string;
  guests_count: number;
  image_url: string;
  is_featured: boolean;
  created_at?: string;
}

export interface PopularService {
  id: string;
  slug: string;
  event_type: EventCategory;
  target_route: string;
  title_ru: string;
  title_kk: string;
  subtitle_ru: string;
  subtitle_kk: string;
  price_label_ru: string;
  price_label_kk: string;
  min_guests: number;
  includes_ru: string[];
  includes_kk: string[];
  image_url: string;
}

export interface OrderItemPayload {
  menu_item_id: string;
  name_ru: string;
  name_kk: string;
  quantity: number;
  unit_price_kzt: number;
}

export interface AdditionalServicePayload {
  service_id: string;
  slug: string;
  title_ru: string;
  title_kk: string;
  quantity: number;
  unit_price_kzt: number;
}

export interface EstimateLineItem {
  id?: string;
  item_kind: 'menu_item' | 'service';
  menu_item_id: string | null;
  service_id: string | null;
  title_ru: string;
  title_kk: string;
  quantity: number;
  unit_price_kzt: number;
}

export interface CateringOrder {
  id?: string;
  order_number?: string;
  customer_id?: string;
  assigned_employee_id?: string | null;
  assigned_employee_name?: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  event_type: EventCategory;
  event_date: string;
  event_time: string;
  guests_count: number;
  venue_address: string;
  selected_items: OrderItemPayload[];
  additional_services?: AdditionalServicePayload[];
  estimate_items?: EstimateLineItem[];
  estimated_total_kzt: number;
  final_total_kzt?: number | null;
  notes?: string;
  language: Language;
  status: OrderStatus;
  created_at?: string;
}

export interface ContactInquiry {
  id?: string;
  name: string;
  phone: string;
  message: string;
  language: Language;
  is_resolved?: boolean;
  created_at?: string;
}

export interface Testimonial {
  id: string;
  author_ru: string;
  author_kk: string;
  role_ru: string;
  role_kk: string;
  quote_ru: string;
  quote_kk: string;
  event_type: EventCategory;
  rating: number;
}

export interface CompanySettings {
  companyName: string;
  city: string;
  addressRu: string;
  addressKk: string;
  phone: string;
  whatsapp: string;
  email: string;
  workingHoursRu: string;
  workingHoursKk: string;
  minGuests: number;
  halalCertified: boolean;
}
