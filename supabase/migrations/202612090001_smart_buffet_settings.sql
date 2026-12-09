-- Smart Buffet Builder schema extensions (portion norms, auto-select flag, buffet group)
alter table public.menu_items
  add column if not exists portion_per_guest numeric(5,2) not null default 1.00,
  add column if not exists auto_select_enabled boolean not null default true,
  add column if not exists buffet_group text;

-- Seed default delivery & tableware services for Smart Buffet Builder if missing
insert into public.services (
  event_type_id,
  slug,
  subcategory,
  title_ru,
  title_kk,
  description_ru,
  description_kk,
  price_kzt,
  price_unit_ru,
  price_unit_kk,
  min_order_ru,
  min_order_kk,
  highlights_ru,
  highlights_kk,
  image_url,
  is_active,
  sort_order
)
select
  et.id,
  v.slug,
  v.subcategory,
  v.title_ru,
  v.title_kk,
  v.description_ru,
  v.description_kk,
  v.price_kzt,
  v.price_unit_ru,
  v.price_unit_kk,
  v.min_order_ru,
  v.min_order_kk,
  v.highlights_ru,
  v.highlights_kk,
  v.image_url,
  true,
  v.sort_order
from public.event_types et
cross join (
  values
    (
      'buffet-delivery',
      'delivery',
      'Бережная доставка и термобоксы по Кызылорде',
      'Қызылорда бойынша ұқыпты жеткізу және термобокстар',
      'Специализированный транспорт с термоконтейнерами для сохранения идеальной температуры блюд к точному времени.',
      'Тағамдардың мінсіз температурасын сақтайтын термоконтейнерлі арнайы көлікпен уақытылы жеткізу.',
      12000,
      'за выезд',
      'бір жеткізу',
      'по г. Кызылорда',
      'Қызылорда қ. бойынша',
      '["Термобоксы и контроль температуры","Доставка точно ко времени","Разгрузка на площадке"]'::jsonb,
      '["Термобокстар мен температура бақылауы","Дәл уақытында жеткізу","Алаңға түсіріп беру"]'::jsonb,
      '/images/service-buffet.jpg',
      8
    ),
    (
      'buffet-tableware',
      'tableware',
      'Премиальная фарфоровая и стеклянная посуда',
      'Премиум фарфор және шыны ыдыстар жиынтығы',
      'Аренда фарфоровых тарелок, хрустальных бокалов, золотых приборов и многоярусных этажерок с мойкой после банкета.',
      'Фарфор тәрелкелер, хрусталь бокалдар, алтын құралдар мен этажеркаларды жалға беру және кейін жуу.',
      1500,
      'за персону',
      'адам басына',
      'комплект на гостя',
      'бір қонаққа жиынтық',
      '["Фарфор и золотые приборы","Хрустальные бокалы","Мойка включена в стоимость"]'::jsonb,
      '["Фарфор және алтын құралдар","Хрусталь бокалдар","Ыдыс жуу бағаға кіреді"]'::jsonb,
      '/images/service-banquet.jpg',
      9
    )
) as v(
  slug,
  subcategory,
  title_ru,
  title_kk,
  description_ru,
  description_kk,
  price_kzt,
  price_unit_ru,
  price_unit_kk,
  min_order_ru,
  min_order_kk,
  highlights_ru,
  highlights_kk,
  image_url,
  sort_order
)
where et.slug = 'buffet'
on conflict (slug) do nothing;
