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
-- Migration 0002: Row Level Security (RLS), Role Helpers, Auth Trigger, and Secure Order RPC

-- Helper: check if current authenticated user is an active Admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.users
    where id = auth.uid()
      and role = 'admin'
      and is_active = true
  );
$$;

-- Trigger: auto-create profile row in public.users on Supabase Auth signup (always defaults to 'customer')
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- Enable RLS across ALL tables
alter table public.users enable row level security;
alter table public.customers enable row level security;
alter table public.event_types enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.services enable row level security;
alter table public.employees enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.gallery enable row level security;
alter table public.contact_inquiries enable row level security;

-- ============================================================
-- PUBLIC READABLE CATALOG TABLES (no customer/admin PII)
-- ============================================================

create policy "Public read active event_types"
  on public.event_types for select
  using (is_active = true or public.is_admin());

create policy "Admins manage event_types"
  on public.event_types for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Public read active menu_categories"
  on public.menu_categories for select
  using (is_active = true or public.is_admin());

create policy "Admins manage menu_categories"
  on public.menu_categories for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Public read available menu_items"
  on public.menu_items for select
  using (is_available = true or public.is_admin());

create policy "Admins manage menu_items"
  on public.menu_items for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Public read active services"
  on public.services for select
  using (is_active = true or public.is_admin());

create policy "Admins manage services"
  on public.services for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Public read gallery"
  on public.gallery for select
  using (true);

create policy "Admins manage gallery"
  on public.gallery for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================
-- PROTECTED PERSONAL & ADMIN TABLES
-- ============================================================

-- USERS: users can only read own profile; admins manage all
create policy "Users read own profile or admin"
  on public.users for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "Admins manage users"
  on public.users for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- CUSTOMERS: authenticated customer reads only own record; anon cannot read; admins manage all
create policy "Customers read own record or admin"
  on public.customers for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

create policy "Anyone can insert customer for order"
  on public.customers for insert
  to anon, authenticated
  with check (user_id is null or user_id = auth.uid() or public.is_admin());

create policy "Admins manage customers"
  on public.customers for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ORDERS: clients can create orders, CANNOT read other customers' orders; admins manage all
create policy "Customers read own orders or admin"
  on public.orders for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.customers c
      where c.id = orders.customer_id and c.user_id = auth.uid()
    )
  );

create policy "Clients can submit orders"
  on public.orders for insert
  to anon, authenticated
  with check (status = 'new');

create policy "Admins manage orders"
  on public.orders for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins delete orders"
  on public.orders for delete
  to authenticated
  using (public.is_admin());

-- ORDER_ITEMS: clients can insert for new orders, cannot read other customers' items
create policy "Read own order_items or admin"
  on public.order_items for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.orders o
      join public.customers c on c.id = o.customer_id
      where o.id = order_items.order_id and c.user_id = auth.uid()
    )
  );

create policy "Clients can insert order_items"
  on public.order_items for insert
  to anon, authenticated
  with check (true);

create policy "Admins manage order_items"
  on public.order_items for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- EMPLOYEES: strictly admin only
create policy "Admins manage employees"
  on public.employees for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- PAYMENTS: customer reads own order payments; admins manage all
create policy "Read own payments or admin"
  on public.payments for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.orders o
      join public.customers c on c.id = o.customer_id
      where o.id = payments.order_id and c.user_id = auth.uid()
    )
  );

create policy "Admins manage payments"
  on public.payments for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- CONTACT INQUIRIES: anyone can submit; only admin reads/updates
create policy "Anyone can submit contact inquiry"
  on public.contact_inquiries for insert
  to anon, authenticated
  with check (is_resolved = false);

create policy "Admins manage contact inquiries"
  on public.contact_inquiries for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================
-- TRANSACTIONAL ORDER SUBMISSION RPC (returns order_number securely)
-- ============================================================
create or replace function public.submit_catering_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_event_type_slug text,
  p_event_date date,
  p_event_time text,
  p_guests_count integer,
  p_venue_address text,
  p_menu_items jsonb,
  p_services jsonb,
  p_estimated_total_kzt integer,
  p_notes text,
  p_language text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event_type_id uuid;
  v_base_price_kzt integer;
  v_customer_id uuid;
  v_order public.orders;
  v_item jsonb;
  v_menu_row public.menu_items;
  v_service_row public.services;
  v_qty integer;
  v_server_total integer := 0;
begin
  select id, base_price_kzt into v_event_type_id, v_base_price_kzt
  from public.event_types
  where slug = p_event_type_slug and is_active = true
  limit 1;

  if v_event_type_id is null then
    raise exception 'Unknown or inactive event_type: %', p_event_type_slug;
  end if;

  insert into public.customers (user_id, full_name, phone, email)
  values (
    auth.uid(),
    trim(p_customer_name),
    trim(p_customer_phone),
    nullif(trim(coalesce(p_customer_email, '')), '')
  )
  on conflict (user_id) do update
    set full_name = excluded.full_name,
        phone = excluded.phone,
        email = coalesce(excluded.email, public.customers.email)
  returning id into v_customer_id;

  insert into public.orders (
    customer_id,
    event_type_id,
    event_date,
    event_time,
    guests_count,
    venue_address,
    estimated_total_kzt,
    notes,
    language,
    status
  )
  values (
    v_customer_id,
    v_event_type_id,
    p_event_date,
    p_event_time,
    p_guests_count,
    trim(p_venue_address),
    0,
    nullif(trim(coalesce(p_notes, '')), ''),
    case when p_language = 'kk' then 'kk' else 'ru' end,
    'new'
  )
  returning * into v_order;

  -- Insert selected menu items using authoritative DB prices
  if p_menu_items is not null and jsonb_typeof(p_menu_items) = 'array' then
    for v_item in select * from jsonb_array_elements(p_menu_items)
    loop
      select * into v_menu_row
      from public.menu_items
      where id::text = (v_item->>'menu_item_id') and is_available = true
      limit 1;

      if found then
        v_qty := greatest(v_menu_row.min_order_qty, coalesce((v_item->>'quantity')::integer, v_menu_row.min_order_qty));
        insert into public.order_items (
          order_id, item_kind, menu_item_id, service_id,
          title_ru, title_kk, quantity, unit_price_kzt
        )
        values (
          v_order.id,
          'menu_item',
          v_menu_row.id,
          null,
          v_menu_row.name_ru,
          v_menu_row.name_kk,
          v_qty,
          v_menu_row.price_kzt
        );
        v_server_total := v_server_total + (v_qty * v_menu_row.price_kzt);
      end if;
    end loop;
  end if;

  -- Insert selected services using authoritative DB prices
  if p_services is not null and jsonb_typeof(p_services) = 'array' then
    for v_item in select * from jsonb_array_elements(p_services)
    loop
      select * into v_service_row
      from public.services
      where id::text = (v_item->>'service_id') and is_active = true
      limit 1;

      if found then
        v_qty := greatest(1, coalesce((v_item->>'quantity')::integer, 1));
        insert into public.order_items (
          order_id, item_kind, menu_item_id, service_id,
          title_ru, title_kk, quantity, unit_price_kzt
        )
        values (
          v_order.id,
          'service',
          null,
          v_service_row.id,
          v_service_row.title_ru,
          v_service_row.title_kk,
          v_qty,
          v_service_row.price_kzt
        );
        v_server_total := v_server_total + (v_qty * v_service_row.price_kzt);
      end if;
    end loop;
  end if;

  if v_server_total = 0 then
    v_server_total := greatest(0, p_guests_count) * v_base_price_kzt;
  end if;

  update public.orders
  set estimated_total_kzt = v_server_total
  where id = v_order.id
  returning * into v_order;

  -- Initialize pending payment record using server-computed total
  if v_server_total > 0 then
    insert into public.payments (order_id, amount_kzt, method, status, notes)
    values (
      v_order.id,
      v_server_total,
      'kaspi',
      'pending',
      'Предварительная сумма при оформлении заказа'
    );
  end if;

  return jsonb_build_object(
    'id', v_order.id,
    'order_number', v_order.order_number,
    'estimated_total_kzt', v_order.estimated_total_kzt,
    'created_at', v_order.created_at,
    'status', v_order.status
  );
end;
$$;

grant execute on function public.submit_catering_order(
  text, text, text, text, date, text, integer, text, jsonb, jsonb, integer, text, text
) to anon, authenticated;
-- Migration 0004: 6 Order Statuses, Server-Side Admin Role Verification RPC, and Order Estimate Helpers

-- 1. Update orders.status CHECK constraint to support all 6 workflow statuses:
--    new (Новая), reviewing (На рассмотрении), negotiation (Согласование),
--    confirmed (Подтверждена), completed (Выполнена), cancelled (Отменена)
alter table public.orders
  drop constraint if exists orders_status_check;

alter table public.orders
  add constraint orders_status_check
  check (status in ('new', 'reviewing', 'negotiation', 'confirmed', 'completed', 'cancelled'));

-- 2. Server-side Admin Role Verification RPC (never trust client-only checks)
create or replace function public.verify_admin_access()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_user public.users;
begin
  if auth.uid() is null then
    raise exception 'UNAUTHENTICATED: Admin login required' using errcode = '42501';
  end if;

  select * into v_user
  from public.users
  where id = auth.uid();

  if not found or v_user.role <> 'admin' or v_user.is_active = false then
    raise exception 'FORBIDDEN: Administrator role required on server' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'id', v_user.id,
    'email', v_user.email,
    'full_name', v_user.full_name,
    'phone', v_user.phone,
    'role', v_user.role,
    'is_active', v_user.is_active
  );
end;
$$;

grant execute on function public.verify_admin_access() to authenticated;

-- 3. Server-verified Admin Order & Estimate Update RPC
create or replace function public.admin_save_order_and_estimate(
  p_order_id uuid,
  p_status text,
  p_event_date date,
  p_event_time text,
  p_guests_count integer,
  p_venue_address text,
  p_assigned_employee_id uuid,
  p_final_total_kzt integer,
  p_notes text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_computed_total integer := 0;
begin
  -- Enforce admin check on the server
  if not public.is_admin() then
    raise exception 'FORBIDDEN: Administrator role required' using errcode = '42501';
  end if;

  -- Replace order_items when provided
  if p_items is not null and jsonb_typeof(p_items) = 'array' then
    delete from public.order_items where order_id = p_order_id;

    for v_item in select * from jsonb_array_elements(p_items)
    loop
      insert into public.order_items (
        order_id, item_kind, menu_item_id, service_id,
        title_ru, title_kk, quantity, unit_price_kzt
      )
      values (
        p_order_id,
        coalesce(v_item->>'item_kind', 'service'),
        nullif(v_item->>'menu_item_id', '')::uuid,
        nullif(v_item->>'service_id', '')::uuid,
        coalesce(v_item->>'title_ru', ''),
        coalesce(v_item->>'title_kk', ''),
        greatest(1, (v_item->>'quantity')::integer),
        greatest(0, (v_item->>'unit_price_kzt')::integer)
      );

      v_computed_total := v_computed_total + (
        greatest(1, (v_item->>'quantity')::integer) *
        greatest(0, (v_item->>'unit_price_kzt')::integer)
      );
    end loop;
  end if;

  update public.orders
  set
    status = p_status,
    event_date = p_event_date,
    event_time = p_event_time,
    guests_count = greatest(5, p_guests_count),
    venue_address = trim(p_venue_address),
    assigned_employee_id = p_assigned_employee_id,
    final_total_kzt = coalesce(p_final_total_kzt, case when v_computed_total > 0 then v_computed_total else estimated_total_kzt end),
    estimated_total_kzt = case when v_computed_total > 0 then v_computed_total else estimated_total_kzt end,
    notes = p_notes
  where id = p_order_id;

  return jsonb_build_object('updated', true, 'order_id', p_order_id);
end;
$$;

grant execute on function public.admin_save_order_and_estimate(
  uuid, text, date, text, integer, text, uuid, integer, text, jsonb
) to authenticated;
