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
