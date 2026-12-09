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
