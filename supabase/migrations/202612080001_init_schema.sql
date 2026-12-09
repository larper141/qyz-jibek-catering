-- Migration 0001: Core Relational Schema for QYZ JIBEK Catering (Kyzylorda)
-- Tables: users, customers, event_types, menu_categories, menu_items,
--         services, employees, orders, order_items, payments, gallery, contact_inquiries

create extension if not exists "pgcrypto";

-- Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. USERS (profiles bound to Supabase auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  full_name text not null default '',
  phone text,
  role text not null default 'customer' check (role in ('admin', 'manager', 'customer')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_users_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

create index if not exists idx_users_role on public.users(role);

-- 2. CUSTOMERS
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references public.users(id) on delete set null,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  phone text not null check (char_length(regexp_replace(phone, '\D', '', 'g')) >= 10),
  email text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_customers_updated_at
  before update on public.customers
  for each row execute function public.set_updated_at();

create index if not exists idx_customers_phone on public.customers(phone);
create index if not exists idx_customers_user_id on public.customers(user_id);

-- 3. EVENT TYPES
create table if not exists public.event_types (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug in ('buffet', 'coffee_break', 'celebration', 'corporate')),
  name_ru text not null,
  name_kk text not null,
  description_ru text not null,
  description_kk text not null,
  base_price_kzt integer not null check (base_price_kzt >= 0),
  min_guests integer not null default 10 check (min_guests >= 5),
  is_active boolean not null default true,
  sort_order integer not null default 1,
  created_at timestamptz not null default now()
);

create index if not exists idx_event_types_active_sort on public.event_types(is_active, sort_order);

-- 4. MENU CATEGORIES
create table if not exists public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_ru text not null,
  name_kk text not null,
  sort_order integer not null default 1,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_menu_categories_active_sort on public.menu_categories(is_active, sort_order);

-- 5. MENU ITEMS
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.menu_categories(id) on delete restrict,
  slug text unique not null,
  name_ru text not null,
  name_kk text not null,
  description_ru text not null,
  description_kk text not null,
  price_kzt integer not null check (price_kzt > 0),
  weight_grams integer not null default 120 check (weight_grams > 0),
  min_order_qty integer not null default 10 check (min_order_qty >= 1),
  is_halal boolean not null default true,
  is_featured boolean not null default false,
  is_available boolean not null default true,
  image_url text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_menu_items_updated_at
  before update on public.menu_items
  for each row execute function public.set_updated_at();

create index if not exists idx_menu_items_category on public.menu_items(category_id);
create index if not exists idx_menu_items_available_featured on public.menu_items(is_available, is_featured);

-- 6. SERVICES (Buffet / Coffee Break / Celebration service packages)
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  event_type_id uuid not null references public.event_types(id) on delete restrict,
  slug text unique not null,
  subcategory text not null,
  title_ru text not null,
  title_kk text not null,
  description_ru text not null,
  description_kk text not null,
  price_kzt integer not null check (price_kzt >= 0),
  price_unit_ru text not null default 'за персону',
  price_unit_kk text not null default 'адам басына',
  min_order_ru text not null default 'от 15 персон',
  min_order_kk text not null default '15 адамнан бастап',
  highlights_ru jsonb not null default '[]'::jsonb,
  highlights_kk jsonb not null default '[]'::jsonb,
  image_url text not null,
  is_active boolean not null default true,
  sort_order integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_services_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

create index if not exists idx_services_event_type_sort on public.services(event_type_id, is_active, sort_order);

-- 7. EMPLOYEES
create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references public.users(id) on delete set null,
  full_name text not null,
  role_title_ru text not null,
  role_title_kk text not null,
  phone text not null,
  is_active boolean not null default true,
  hired_at date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_employees_active on public.employees(is_active);

-- 8. ORDERS
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null default (
    'QJ-' || to_char(now(), 'YYMM') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 4))
  ),
  customer_id uuid not null references public.customers(id) on delete restrict,
  event_type_id uuid not null references public.event_types(id) on delete restrict,
  assigned_employee_id uuid references public.employees(id) on delete set null,
  event_date date not null,
  event_time text not null,
  guests_count integer not null check (guests_count >= 5),
  venue_address text not null check (char_length(trim(venue_address)) >= 3),
  estimated_total_kzt integer not null default 0 check (estimated_total_kzt >= 0),
  final_total_kzt integer check (final_total_kzt is null or final_total_kzt >= 0),
  notes text,
  language text not null default 'ru' check (language in ('ru', 'kk')),
  status text not null default 'new' check (status in ('new', 'confirmed', 'preparing', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create index if not exists idx_orders_customer on public.orders(customer_id);
create index if not exists idx_orders_event_type on public.orders(event_type_id);
create index if not exists idx_orders_status_date on public.orders(status, event_date);
create index if not exists idx_orders_created_at on public.orders(created_at desc);

-- 9. ORDER ITEMS
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  item_kind text not null check (item_kind in ('menu_item', 'service')),
  menu_item_id uuid references public.menu_items(id) on delete set null,
  service_id uuid references public.services(id) on delete set null,
  title_ru text not null,
  title_kk text not null,
  quantity integer not null check (quantity > 0),
  unit_price_kzt integer not null check (unit_price_kzt >= 0),
  line_total_kzt integer generated always as (quantity * unit_price_kzt) stored,
  created_at timestamptz not null default now(),
  constraint order_items_kind_ref_check check (
    (item_kind = 'menu_item' and menu_item_id is not null and service_id is null)
    or (item_kind = 'service' and service_id is not null and menu_item_id is null)
  )
);

create index if not exists idx_order_items_order on public.order_items(order_id);
create index if not exists idx_order_items_menu_item on public.order_items(menu_item_id);
create index if not exists idx_order_items_service on public.order_items(service_id);

-- 10. PAYMENTS
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  amount_kzt integer not null check (amount_kzt > 0),
  method text not null default 'kaspi' check (method in ('kaspi', 'card', 'cash', 'transfer')),
  status text not null default 'pending' check (status in ('pending', 'paid', 'refunded', 'failed')),
  reference_code text,
  paid_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_payments_order on public.payments(order_id);
create index if not exists idx_payments_status on public.payments(status);

-- 11. GALLERY
create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  event_type_id uuid references public.event_types(id) on delete set null,
  title_ru text not null,
  title_kk text not null,
  event_location_ru text not null,
  event_location_kk text not null,
  guests_count integer not null default 50 check (guests_count >= 1),
  image_url text not null,
  is_featured boolean not null default false,
  sort_order integer not null default 1,
  created_at timestamptz not null default now()
);

create index if not exists idx_gallery_event_type_featured on public.gallery(event_type_id, is_featured, sort_order);

-- 12. CONTACT INQUIRIES (quick consultation form)
create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  message text not null,
  language text not null default 'ru' check (language in ('ru', 'kk')),
  is_resolved boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_inquiries_resolved on public.contact_inquiries(is_resolved, created_at desc);
