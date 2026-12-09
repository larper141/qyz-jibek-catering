import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Users } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import type { CateringOrder } from '@/types/catering';
import { Badge } from '@/components/ui/Badge';

interface AdminCalendarViewProps {
  orders: CateringOrder[];
  onSelectOrder: (order: CateringOrder) => void;
}

export function AdminCalendarView({ orders, onSelectOrder }: AdminCalendarViewProps) {
  const { language, t } = useLanguage();
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // Mon=0..Sun=6

  const ordersByDate = useMemo(() => {
    const map: Record<string, CateringOrder[]> = {};
    orders.forEach((o) => {
      if (!o.event_date) return;
      if (!map[o.event_date]) map[o.event_date] = [];
      map[o.event_date].push(o);
    });
    return map;
  }, [orders]);

  const monthLabel = cursor.toLocaleDateString(language === 'kk' ? 'kk-KZ' : 'ru-RU', {
    month: 'long',
    year: 'numeric',
  });

  const weekdays =
    language === 'kk'
      ? ['Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб', 'Жк']
      : ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

  const cells: (number | null)[] = [
    ...Array.from({ length: startWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const selectedOrders = selectedDay ? ordersByDate[selectedDay] ?? [] : [];

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-8 rounded-2xl border border-beige bg-ivory/75 p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-espresso capitalize">
            {monthLabel}
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCursor(new Date(year, month - 1, 1))}
              className="rounded-full border border-beige bg-cream p-2 text-espresso hover:border-gold"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCursor(new Date(year, month + 1, 1))}
              className="rounded-full border border-beige bg-cream p-2 text-espresso hover:border-gold"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-umber">
          {weekdays.map((wd) => (
            <div key={wd} className="py-1">
              {wd}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {cells.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} className="h-20 rounded-xl bg-cream/30" />;
            }
            const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(
              2,
              '0'
            )}`;
            const dayOrders = ordersByDate[iso] ?? [];
            const isSelected = selectedDay === iso;

            return (
              <button
                key={iso}
                type="button"
                onClick={() => setSelectedDay(iso)}
                className={`h-20 rounded-xl border p-2 text-left flex flex-col justify-between transition-all ${
                  isSelected
                    ? 'border-espresso bg-espresso text-cream shadow-luxury-sm'
                    : dayOrders.length > 0
                      ? 'border-gold/70 bg-cream hover:border-espresso'
                      : 'border-beige bg-cream/70 hover:border-gold/50'
                }`}
              >
                <span className="text-xs font-bold">{day}</span>
                {dayOrders.length > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold truncate ${
                      isSelected
                        ? 'bg-gold text-obsidian'
                        : 'bg-espresso text-gold-light'
                    }`}
                  >
                    {dayOrders.length}{' '}
                    {language === 'kk' ? 'шара' : dayOrders.length === 1 ? 'заказ' : 'заказа'}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-4 rounded-2xl border border-beige bg-ivory/75 p-5 sm:p-6 space-y-4">
        <h3 className="font-display text-2xl font-semibold text-espresso">
          {selectedDay ||
            (language === 'kk' ? 'Күнді таңдаңыз' : 'Выберите день в календаре')}
        </h3>

        {selectedDay && selectedOrders.length === 0 && (
          <p className="text-sm text-umber">
            {language === 'kk'
              ? 'Бұл күнге жоспарланған шаралар жоқ.'
              : 'На эту дату мероприятий не запланировано.'}
          </p>
        )}

        <div className="space-y-3">
          {selectedOrders.map((order) => (
            <button
              key={order.id}
              type="button"
              onClick={() => onSelectOrder(order)}
              className="w-full rounded-xl border border-beige bg-cream p-4 text-left hover:border-gold transition-colors space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge variant="gold">{t.adminPage.statuses[order.status]}</Badge>
                <span className="text-xs font-semibold text-umber">{order.event_time}</span>
              </div>
              <div className="font-display text-xl font-semibold text-espresso">
                {order.customer_name}
              </div>
              <div className="text-xs text-umber flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-gold-dark shrink-0" />
                <span className="truncate">{order.venue_address}</span>
              </div>
              <div className="text-xs text-umber flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-gold-dark shrink-0" />
                {order.guests_count} {t.common.guestsLabel}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
