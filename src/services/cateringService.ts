import {
  INITIAL_GALLERY_ITEMS,
  INITIAL_MENU_ITEMS,
  INITIAL_SERVICE_PACKAGES,
} from '@/data/mockData';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type {
  BuffetMenuGroup,
  CateringOrder,
  CompanySettings,
  ContactInquiry,
  CustomerRecord,
  EmployeeRecord,
  EstimateLineItem,
  EventCategory,
  GalleryItem,
  MenuItem,
  OrderStatus,
  PaymentRecord,
  PaymentStatus,
  ServicePackage,
  UserProfile,
} from '@/types/catering';

const MENU_STORAGE_KEY = 'qyz_jibek_menu_items_v1';
const SMART_OVERRIDES_KEY = 'qyz_jibek_smart_buffet_overrides_v1';
const SERVICES_STORAGE_KEY = 'qyz_jibek_service_packages_v1';
const INQUIRIES_STORAGE_KEY = 'qyz_jibek_inquiries_v1';
const SETTINGS_STORAGE_KEY = 'qyz_jibek_company_settings_v1';

export const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  companyName: 'QYZ JIBEK · ЖШС «РАИМ»',
  city: 'Кызылорда, Казахстан',
  addressRu: 'Казахстан, Кызылорда, ул. Мухамедгали Сужикова, 11А',
  addressKk: 'Қазақстан, Қызылорда, Мұхамедғали Сужиков көшесі, 11А',
  phone: '+7 (702) 623-44-98',
  whatsapp: '+7 (702) 623-44-98',
  email: 'too_raim@mail.ru',
  workingHoursRu: 'Ежедневно: 10:00 – 19:00',
  workingHoursKk: 'Күн сайын: 10:00 – 19:00',
  minGuests: 10,
  halalCertified: true,
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota issues
  }
}

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super('SUPABASE_NOT_CONFIGURED');
    this.name = 'DatabaseNotConfiguredError';
  }
}

export class DatabaseSaveError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DatabaseSaveError';
  }
}

interface RawMenuRow {
  id: string;
  category_id: string;
  slug: string;
  name_ru: string;
  name_kk: string;
  description_ru: string;
  description_kk: string;
  ingredients_ru?: string[] | null;
  ingredients_kk?: string[] | null;
  price_kzt: number;
  weight_grams: number;
  min_order_qty: number;
  portion_per_guest?: number | null;
  auto_select_enabled?: boolean | null;
  buffet_group?: BuffetMenuGroup | null;
  is_halal: boolean;
  is_featured: boolean;
  is_available: boolean;
  image_url: string;
  created_at: string;
  menu_categories?: { slug?: string } | { slug?: string }[] | null;
}

interface RawServiceRow {
  id: string;
  event_type_id: string;
  slug: string;
  subcategory: string;
  title_ru: string;
  title_kk: string;
  description_ru: string;
  description_kk: string;
  ingredients_ru?: string[] | null;
  ingredients_kk?: string[] | null;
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
  event_types?: { slug?: string } | { slug?: string }[] | null;
}

interface RawGalleryRow {
  id: string;
  event_type_id: string | null;
  title_ru: string;
  title_kk: string;
  event_location_ru: string;
  event_location_kk: string;
  guests_count: number;
  image_url: string;
  is_featured: boolean;
  created_at: string;
  event_types?: { slug?: string } | { slug?: string }[] | null;
}

function extractSlug(
  rel: { slug?: string } | { slug?: string }[] | null | undefined,
  fallback: string
): string {
  if (!rel) return fallback;
  if (Array.isArray(rel)) return rel[0]?.slug ?? fallback;
  return rel.slug ?? fallback;
}

export const cateringService = {
  // ==========================================================
  // SERVER-VERIFIED ADMIN AUTHENTICATION
  // ==========================================================
  async getCurrentAdmin(): Promise<UserProfile | null> {
    if (!isSupabaseConfigured || !supabase) return null;
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return null;

    // Verify admin role strictly on PostgreSQL server via SECURITY DEFINER RPC
    const { data, error } = await supabase.rpc('verify_admin_access');
    if (error || !data) return null;
    return data as UserProfile;
  },

  async signInAdmin(email: string, password: string): Promise<UserProfile> {
    if (!isSupabaseConfigured || !supabase) {
      throw new DatabaseNotConfiguredError();
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error || !data.user) {
      throw new DatabaseSaveError(error?.message || 'Invalid email or password');
    }

    // Server-side role verification
    const rpcRes = await supabase.rpc('verify_admin_access');
    if (rpcRes.error || !rpcRes.data) {
      await supabase.auth.signOut();
      throw new DatabaseSaveError(
        rpcRes.error?.message || 'Access denied: administrator role required on server'
      );
    }
    return rpcRes.data as UserProfile;
  },

  async signOutAdmin(): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
  },

  // ==========================================================
  // PUBLIC CATALOG READS
  // ==========================================================
  async getMenuItems(): Promise<MenuItem[]> {
    type SmartOverride = {
      portion_per_guest?: number;
      auto_select_enabled?: boolean;
      buffet_group?: BuffetMenuGroup;
    };
    const overrides = readLocal<Record<string, SmartOverride>>(SMART_OVERRIDES_KEY, {});

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*, menu_categories(slug)')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        return (data as RawMenuRow[]).map((row) => {
          const ov = overrides[row.id];
          const fallbackMatch = INITIAL_MENU_ITEMS.find((m) => m.slug === row.slug);
          return {
            id: row.id,
            category_id: row.category_id,
            slug: row.slug,
            category: extractSlug(row.menu_categories, 'buffet') as MenuItem['category'],
            name_ru: row.name_ru,
            name_kk: row.name_kk,
            description_ru: row.description_ru,
            description_kk: row.description_kk,
            ingredients_ru:
              Array.isArray(row.ingredients_ru) && row.ingredients_ru.length > 0
                ? row.ingredients_ru
                : fallbackMatch?.ingredients_ru,
            ingredients_kk:
              Array.isArray(row.ingredients_kk) && row.ingredients_kk.length > 0
                ? row.ingredients_kk
                : fallbackMatch?.ingredients_kk,
            price_kzt: row.price_kzt,
            weight_grams: row.weight_grams,
            min_order_qty: row.min_order_qty,
            portion_per_guest:
              typeof row.portion_per_guest === 'number'
                ? row.portion_per_guest
                : ov?.portion_per_guest,
            auto_select_enabled:
              typeof row.auto_select_enabled === 'boolean'
                ? row.auto_select_enabled
                : ov?.auto_select_enabled ?? true,
            buffet_group: row.buffet_group ?? ov?.buffet_group,
            is_halal: row.is_halal,
            is_featured: row.is_featured,
            is_available: row.is_available,
            image_url: row.image_url,
            created_at: row.created_at,
          };
        });
      }
    }
    const localItems = readLocal<MenuItem[]>(MENU_STORAGE_KEY, INITIAL_MENU_ITEMS);
    return localItems.map((item) => {
      const ov = overrides[item.id];
      return ov ? { ...item, ...ov } : item;
    });
  },

  async getServicePackages(eventType?: EventCategory): Promise<ServicePackage[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('services')
        .select('*, event_types(slug)')
        .order('sort_order', { ascending: true });

      if (!error && data && data.length > 0) {
        const mapped: ServicePackage[] = (data as RawServiceRow[]).map((row) => ({
          id: row.id,
          event_type_id: row.event_type_id,
          slug: row.slug,
          event_type: extractSlug(row.event_types, 'buffet') as EventCategory,
          subcategory: row.subcategory,
          title_ru: row.title_ru,
          title_kk: row.title_kk,
          description_ru: row.description_ru,
          description_kk: row.description_kk,
          price_kzt: row.price_kzt,
          price_unit_ru: row.price_unit_ru,
          price_unit_kk: row.price_unit_kk,
          min_order_ru: row.min_order_ru,
          min_order_kk: row.min_order_kk,
          highlights_ru: Array.isArray(row.highlights_ru) ? row.highlights_ru : [],
          highlights_kk: Array.isArray(row.highlights_kk) ? row.highlights_kk : [],
          image_url: row.image_url,
          is_active: row.is_active,
          sort_order: row.sort_order,
        }));
        return eventType
          ? mapped.filter((s) => s.event_type === eventType)
          : mapped;
      }
    }
    const local = readLocal<ServicePackage[]>(
      SERVICES_STORAGE_KEY,
      INITIAL_SERVICE_PACKAGES
    );
    const sorted = [...local].sort((a, b) => a.sort_order - b.sort_order);
    return eventType ? sorted.filter((s) => s.event_type === eventType) : sorted;
  },

  async getGalleryItems(): Promise<GalleryItem[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('gallery')
        .select('*, event_types(slug)')
        .order('sort_order', { ascending: true });

      if (!error && data && data.length > 0) {
        return (data as RawGalleryRow[]).map((row) => ({
          id: row.id,
          event_type_id: row.event_type_id ?? undefined,
          title_ru: row.title_ru,
          title_kk: row.title_kk,
          category: extractSlug(row.event_types, 'buffet') as EventCategory,
          event_location_ru: row.event_location_ru,
          event_location_kk: row.event_location_kk,
          guests_count: row.guests_count,
          image_url: row.image_url,
          is_featured: row.is_featured,
          created_at: row.created_at,
        }));
      }
    }
    return INITIAL_GALLERY_ITEMS;
  },

  // ==========================================================
  // ORDER CREATION (STRICT SUPABASE CONFIRMATION)
  // ==========================================================
  async createOrder(
    order: CateringOrder
  ): Promise<{ data: CateringOrder; source: 'supabase' }> {
    if (!isSupabaseConfigured || !supabase) {
      throw new DatabaseNotConfiguredError();
    }

    const rpcRes = await supabase.rpc('submit_catering_order', {
      p_customer_name: order.customer_name,
      p_customer_phone: order.customer_phone,
      p_customer_email: order.customer_email ?? null,
      p_event_type_slug: order.event_type,
      p_event_date: order.event_date,
      p_event_time: order.event_time,
      p_guests_count: order.guests_count,
      p_venue_address: order.venue_address,
      p_menu_items: order.selected_items,
      p_services: order.additional_services ?? [],
      p_estimated_total_kzt: order.estimated_total_kzt,
      p_notes: order.notes ?? null,
      p_language: order.language,
    });

    if (rpcRes.error || !rpcRes.data) {
      throw new DatabaseSaveError(
        rpcRes.error?.message || 'Database did not return order confirmation'
      );
    }

    const confirmed = rpcRes.data as {
      id: string;
      order_number: string;
      created_at: string;
      status: OrderStatus;
    };

    return {
      data: {
        ...order,
        id: confirmed.id,
        order_number: confirmed.order_number,
        created_at: confirmed.created_at,
        status: confirmed.status,
      },
      source: 'supabase',
    };
  },

  // ==========================================================
  // ADMIN MANAGEMENT (RLS + SERVER-SIDE ROLE VERIFICATION)
  // ==========================================================
  async getOrders(): Promise<CateringOrder[]> {
    if (!isSupabaseConfigured || !supabase) return [];

    const { data, error } = await supabase
      .from('orders')
      .select(
        `
        id, order_number, customer_id, assigned_employee_id, event_date, event_time,
        guests_count, venue_address, estimated_total_kzt, final_total_kzt,
        notes, language, status, created_at,
        customers(id, full_name, phone, email),
        event_types(slug),
        employees(full_name),
        order_items(id, item_kind, menu_item_id, service_id, title_ru, title_kk, quantity, unit_price_kzt)
      `
      )
      .order('created_at', { ascending: false });

    if (error || !data) {
      throw new DatabaseSaveError(error?.message || 'Failed to read orders');
    }

    interface JoinedOrderRow {
      id: string;
      order_number: string;
      customer_id: string;
      assigned_employee_id: string | null;
      event_date: string;
      event_time: string;
      guests_count: number;
      venue_address: string;
      estimated_total_kzt: number;
      final_total_kzt: number | null;
      notes: string | null;
      language: 'ru' | 'kk';
      status: OrderStatus;
      created_at: string;
      customers:
        | { id: string; full_name: string; phone: string; email: string | null }
        | { id: string; full_name: string; phone: string; email: string | null }[]
        | null;
      event_types: { slug: EventCategory } | { slug: EventCategory }[] | null;
      employees: { full_name: string } | { full_name: string }[] | null;
      order_items: {
        id: string;
        item_kind: 'menu_item' | 'service';
        menu_item_id: string | null;
        service_id: string | null;
        title_ru: string;
        title_kk: string;
        quantity: number;
        unit_price_kzt: number;
      }[];
    }

    return (data as unknown as JoinedOrderRow[]).map((row) => {
      const cust = Array.isArray(row.customers) ? row.customers[0] : row.customers;
      const et = Array.isArray(row.event_types) ? row.event_types[0] : row.event_types;
      const emp = Array.isArray(row.employees) ? row.employees[0] : row.employees;
      const items = row.order_items ?? [];
      return {
        id: row.id,
        order_number: row.order_number,
        customer_id: row.customer_id,
        assigned_employee_id: row.assigned_employee_id,
        assigned_employee_name: emp?.full_name ?? null,
        customer_name: cust?.full_name ?? '',
        customer_phone: cust?.phone ?? '',
        customer_email: cust?.email ?? undefined,
        event_type: (et?.slug ?? 'buffet') as EventCategory,
        event_date: row.event_date,
        event_time: row.event_time,
        guests_count: row.guests_count,
        venue_address: row.venue_address,
        estimated_total_kzt: row.estimated_total_kzt,
        final_total_kzt: row.final_total_kzt,
        notes: row.notes ?? undefined,
        language: row.language,
        status: row.status,
        created_at: row.created_at,
        estimate_items: items.map((i) => ({
          id: i.id,
          item_kind: i.item_kind,
          menu_item_id: i.menu_item_id,
          service_id: i.service_id,
          title_ru: i.title_ru,
          title_kk: i.title_kk,
          quantity: i.quantity,
          unit_price_kzt: i.unit_price_kzt,
        })),
        selected_items: items
          .filter((i) => i.item_kind === 'menu_item')
          .map((i) => ({
            menu_item_id: i.menu_item_id ?? i.id,
            name_ru: i.title_ru,
            name_kk: i.title_kk,
            quantity: i.quantity,
            unit_price_kzt: i.unit_price_kzt,
          })),
        additional_services: items
          .filter((i) => i.item_kind === 'service')
          .map((i) => ({
            service_id: i.service_id ?? i.id,
            slug: i.id,
            title_ru: i.title_ru,
            title_kk: i.title_kk,
            quantity: i.quantity,
            unit_price_kzt: i.unit_price_kzt,
          })),
      };
    });
  },

  async updateOrderStatus(id: string, status: OrderStatus): Promise<CateringOrder[]> {
    if (!isSupabaseConfigured || !supabase) {
      throw new DatabaseNotConfiguredError();
    }
    const { error } = await supabase.from('orders').update({ status }).eq('id', id);
    if (error) throw new DatabaseSaveError(error.message);
    return this.getOrders();
  },

  async saveOrderAndEstimate(params: {
    orderId: string;
    status: OrderStatus;
    eventDate: string;
    eventTime: string;
    guestsCount: number;
    venueAddress: string;
    assignedEmployeeId: string | null;
    finalTotalKzt: number;
    notes: string;
    items: EstimateLineItem[];
  }): Promise<CateringOrder[]> {
    if (!isSupabaseConfigured || !supabase) {
      throw new DatabaseNotConfiguredError();
    }
    const { error } = await supabase.rpc('admin_save_order_and_estimate', {
      p_order_id: params.orderId,
      p_status: params.status,
      p_event_date: params.eventDate,
      p_event_time: params.eventTime,
      p_guests_count: params.guestsCount,
      p_venue_address: params.venueAddress,
      p_assigned_employee_id: params.assignedEmployeeId,
      p_final_total_kzt: params.finalTotalKzt,
      p_notes: params.notes,
      p_items: params.items.map((item) => ({
        item_kind: item.item_kind,
        menu_item_id: item.menu_item_id ?? '',
        service_id: item.service_id ?? '',
        title_ru: item.title_ru,
        title_kk: item.title_kk,
        quantity: item.quantity,
        unit_price_kzt: item.unit_price_kzt,
      })),
    });
    if (error) throw new DatabaseSaveError(error.message);
    return this.getOrders();
  },

  async getCustomers(): Promise<CustomerRecord[]> {
    if (!isSupabaseConfigured || !supabase) return [];
    const { data, error } = await supabase
      .from('customers')
      .select('id, full_name, phone, email, notes, created_at')
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    return data as CustomerRecord[];
  },

  async updateMenuItemPrice(id: string, priceKzt: number): Promise<MenuItem[]> {
    if (!isSupabaseConfigured || !supabase) {
      throw new DatabaseNotConfiguredError();
    }
    const { error } = await supabase
      .from('menu_items')
      .update({ price_kzt: priceKzt })
      .eq('id', id);
    if (error) throw new DatabaseSaveError(error.message);
    return this.getMenuItems();
  },

  async toggleMenuItemAvailability(id: string, isAvailable: boolean): Promise<MenuItem[]> {
    if (!isSupabaseConfigured || !supabase) {
      throw new DatabaseNotConfiguredError();
    }
    const { error } = await supabase
      .from('menu_items')
      .update({ is_available: isAvailable })
      .eq('id', id);
    if (error) throw new DatabaseSaveError(error.message);
    return this.getMenuItems();
  },

  async updateMenuItemSettings(
    id: string,
    patch: {
      price_kzt?: number;
      weight_grams?: number;
      categorySlug?: MenuItem['category'];
      portion_per_guest?: number;
      auto_select_enabled?: boolean;
      buffet_group?: BuffetMenuGroup;
      is_available?: boolean;
    }
  ): Promise<MenuItem[]> {
    // Persist smart-buffet fields locally as immediate fallback alongside DB update
    const overrides = readLocal<
      Record<
        string,
        {
          portion_per_guest?: number;
          auto_select_enabled?: boolean;
          buffet_group?: BuffetMenuGroup;
        }
      >
    >(SMART_OVERRIDES_KEY, {});
    overrides[id] = {
      ...overrides[id],
      ...(patch.portion_per_guest !== undefined
        ? { portion_per_guest: patch.portion_per_guest }
        : {}),
      ...(patch.auto_select_enabled !== undefined
        ? { auto_select_enabled: patch.auto_select_enabled }
        : {}),
      ...(patch.buffet_group !== undefined ? { buffet_group: patch.buffet_group } : {}),
    };
    writeLocal(SMART_OVERRIDES_KEY, overrides);

    if (isSupabaseConfigured && supabase) {
      const baseUpdate: Record<string, unknown> = {};
      if (patch.price_kzt !== undefined) baseUpdate.price_kzt = patch.price_kzt;
      if (patch.weight_grams !== undefined) baseUpdate.weight_grams = patch.weight_grams;
      if (patch.is_available !== undefined) baseUpdate.is_available = patch.is_available;

      if (patch.categorySlug) {
        const { data: cat } = await supabase
          .from('menu_categories')
          .select('id')
          .eq('slug', patch.categorySlug)
          .maybeSingle();
        if (cat?.id) {
          baseUpdate.category_id = cat.id;
        }
      }

      if (Object.keys(baseUpdate).length > 0) {
        const { error } = await supabase.from('menu_items').update(baseUpdate).eq('id', id);
        if (error) throw new DatabaseSaveError(error.message);
      }

      // Attempt updating smart columns if migration has been applied
      const smartUpdate: Record<string, unknown> = {};
      if (patch.portion_per_guest !== undefined) {
        smartUpdate.portion_per_guest = patch.portion_per_guest;
      }
      if (patch.auto_select_enabled !== undefined) {
        smartUpdate.auto_select_enabled = patch.auto_select_enabled;
      }
      if (patch.buffet_group !== undefined) {
        smartUpdate.buffet_group = patch.buffet_group;
      }
      if (Object.keys(smartUpdate).length > 0) {
        await supabase.from('menu_items').update(smartUpdate).eq('id', id);
      }
      return this.getMenuItems();
    }

    const current = readLocal<MenuItem[]>(MENU_STORAGE_KEY, INITIAL_MENU_ITEMS);
    const updated = current.map((item) =>
      item.id === id
        ? {
            ...item,
            ...(patch.price_kzt !== undefined ? { price_kzt: patch.price_kzt } : {}),
            ...(patch.weight_grams !== undefined ? { weight_grams: patch.weight_grams } : {}),
            ...(patch.categorySlug ? { category: patch.categorySlug } : {}),
            ...(patch.is_available !== undefined ? { is_available: patch.is_available } : {}),
            ...(patch.portion_per_guest !== undefined
              ? { portion_per_guest: patch.portion_per_guest }
              : {}),
            ...(patch.auto_select_enabled !== undefined
              ? { auto_select_enabled: patch.auto_select_enabled }
              : {}),
            ...(patch.buffet_group !== undefined ? { buffet_group: patch.buffet_group } : {}),
          }
        : item
    );
    writeLocal(MENU_STORAGE_KEY, updated);
    return this.getMenuItems();
  },

  async createMenuItem(input: {
    categorySlug: string;
    name_ru: string;
    name_kk: string;
    description_ru: string;
    description_kk: string;
    price_kzt: number;
    weight_grams: number;
    min_order_qty: number;
    image_url: string;
  }): Promise<MenuItem[]> {
    if (!isSupabaseConfigured || !supabase) {
      throw new DatabaseNotConfiguredError();
    }
    const { data: cat, error: catErr } = await supabase
      .from('menu_categories')
      .select('id')
      .eq('slug', input.categorySlug)
      .single();
    if (catErr || !cat) throw new DatabaseSaveError('Menu category not found');

    const slug = `dish-${Date.now().toString(36)}`;
    const { error } = await supabase.from('menu_items').insert([
      {
        category_id: cat.id,
        slug,
        name_ru: input.name_ru,
        name_kk: input.name_kk,
        description_ru: input.description_ru,
        description_kk: input.description_kk,
        price_kzt: input.price_kzt,
        weight_grams: input.weight_grams,
        min_order_qty: input.min_order_qty,
        image_url: input.image_url || '/images/service-buffet.jpg',
        is_halal: true,
        is_featured: false,
        is_available: true,
      },
    ]);
    if (error) throw new DatabaseSaveError(error.message);
    return this.getMenuItems();
  },

  async updateServicePackage(
    id: string,
    patch: Partial<
      Pick<ServicePackage, 'price_kzt' | 'is_active' | 'title_ru' | 'description_ru'>
    >
  ): Promise<ServicePackage[]> {
    if (!isSupabaseConfigured || !supabase) {
      throw new DatabaseNotConfiguredError();
    }
    const { error } = await supabase.from('services').update(patch).eq('id', id);
    if (error) throw new DatabaseSaveError(error.message);
    return this.getServicePackages();
  },

  async getEmployees(): Promise<EmployeeRecord[]> {
    if (!isSupabaseConfigured || !supabase) return [];
    const { data, error } = await supabase
      .from('employees')
      .select('id, full_name, role_title_ru, role_title_kk, phone, is_active, hired_at')
      .order('created_at', { ascending: true });
    if (error || !data) return [];
    return data as EmployeeRecord[];
  },

  async createEmployee(input: {
    full_name: string;
    role_title_ru: string;
    role_title_kk: string;
    phone: string;
  }): Promise<EmployeeRecord[]> {
    if (!isSupabaseConfigured || !supabase) {
      throw new DatabaseNotConfiguredError();
    }
    const { error } = await supabase.from('employees').insert([{ ...input, is_active: true }]);
    if (error) throw new DatabaseSaveError(error.message);
    return this.getEmployees();
  },

  async toggleEmployeeActive(id: string, isActive: boolean): Promise<EmployeeRecord[]> {
    if (!isSupabaseConfigured || !supabase) {
      throw new DatabaseNotConfiguredError();
    }
    const { error } = await supabase
      .from('employees')
      .update({ is_active: isActive })
      .eq('id', id);
    if (error) throw new DatabaseSaveError(error.message);
    return this.getEmployees();
  },

  async createGalleryItem(input: {
    eventTypeSlug: EventCategory;
    title_ru: string;
    title_kk: string;
    event_location_ru: string;
    event_location_kk: string;
    guests_count: number;
    image_url: string;
  }): Promise<GalleryItem[]> {
    if (!isSupabaseConfigured || !supabase) {
      throw new DatabaseNotConfiguredError();
    }
    const { data: et } = await supabase
      .from('event_types')
      .select('id')
      .eq('slug', input.eventTypeSlug)
      .single();

    const { error } = await supabase.from('gallery').insert([
      {
        event_type_id: et?.id ?? null,
        title_ru: input.title_ru,
        title_kk: input.title_kk,
        event_location_ru: input.event_location_ru,
        event_location_kk: input.event_location_kk,
        guests_count: input.guests_count,
        image_url: input.image_url,
        is_featured: true,
      },
    ]);
    if (error) throw new DatabaseSaveError(error.message);
    return this.getGalleryItems();
  },

  async deleteGalleryItem(id: string): Promise<GalleryItem[]> {
    if (!isSupabaseConfigured || !supabase) {
      throw new DatabaseNotConfiguredError();
    }
    const { error } = await supabase.from('gallery').delete().eq('id', id);
    if (error) throw new DatabaseSaveError(error.message);
    return this.getGalleryItems();
  },

  async getPayments(): Promise<PaymentRecord[]> {
    if (!isSupabaseConfigured || !supabase) return [];
    const { data, error } = await supabase
      .from('payments')
      .select(
        'id, order_id, amount_kzt, method, status, reference_code, paid_at, notes, created_at, orders(order_number)'
      )
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    interface RawPayment extends PaymentRecord {
      orders?: { order_number?: string } | { order_number?: string }[] | null;
    }
    return (data as unknown as RawPayment[]).map((row) => ({
      ...row,
      order_number: Array.isArray(row.orders)
        ? row.orders[0]?.order_number
        : row.orders?.order_number,
    }));
  },

  async updatePaymentStatus(id: string, status: PaymentStatus): Promise<PaymentRecord[]> {
    if (!isSupabaseConfigured || !supabase) {
      throw new DatabaseNotConfiguredError();
    }
    const patch = {
      status,
      paid_at: status === 'paid' ? new Date().toISOString() : null,
    };
    const { error } = await supabase.from('payments').update(patch).eq('id', id);
    if (error) throw new DatabaseSaveError(error.message);
    return this.getPayments();
  },

  getCompanySettings(): CompanySettings {
    return readLocal<CompanySettings>(SETTINGS_STORAGE_KEY, DEFAULT_COMPANY_SETTINGS);
  },

  saveCompanySettings(settings: CompanySettings): CompanySettings {
    writeLocal(SETTINGS_STORAGE_KEY, settings);
    return settings;
  },

  async createContactInquiry(
    inquiry: ContactInquiry
  ): Promise<{ data: ContactInquiry; source: 'supabase' | 'local' }> {
    if (isSupabaseConfigured && supabase) {
      const res = await supabase.from('contact_inquiries').insert([
        {
          name: inquiry.name,
          phone: inquiry.phone,
          message: inquiry.message,
          language: inquiry.language,
          is_resolved: false,
        },
      ]);
      if (res.error) {
        throw new DatabaseSaveError(res.error.message);
      }
      return {
        data: { ...inquiry, id: crypto.randomUUID(), created_at: new Date().toISOString() },
        source: 'supabase',
      };
    }
    const existing = readLocal<ContactInquiry[]>(INQUIRIES_STORAGE_KEY, []);
    const created: ContactInquiry = {
      ...inquiry,
      id: crypto.randomUUID(),
      is_resolved: false,
      created_at: new Date().toISOString(),
    };
    writeLocal(INQUIRIES_STORAGE_KEY, [created, ...existing]);
    return { data: created, source: 'local' };
  },
};
