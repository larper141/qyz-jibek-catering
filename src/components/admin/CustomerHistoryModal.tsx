import { Calendar, Phone, X } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import type { CateringOrder, CustomerRecord } from '@/types/catering';
import { Badge } from '@/components/ui/Badge';

interface CustomerHistoryModalProps {
  customer: CustomerRecord;
  orders: CateringOrder[];
  onClose: () => void;
  onSelectOrder: (order: CateringOrder) => void;
}

export function CustomerHistoryModal({
  customer,
  orders,
  onClose,
  onSelectOrder,
}: CustomerHistoryModalProps) {
  const { language, t } = useLanguage();

  const totalSpent = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + (o.final_total_kzt ?? o.estimated_total_kzt), 0);

  const formatKzt = (value: number) =>
    `${new Intl.NumberFormat(language === 'kk' ? 'kk-KZ' : 'ru-RU').format(value)} ${t.common.kzt}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl border border-gold/40 bg-cream p-6 sm:p-8 shadow-luxury max-h-[88vh] overflow-y-auto space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-beige pb-4">
          <div>
            <Badge variant="gold">
              {language === 'kk' ? 'Клиент тарихы' : 'История клиента'}
            </Badge>
            <h2 className="mt-2 font-display text-3xl font-semibold text-espresso">
              {customer.full_name}
            </h2>
            <p className="text-sm text-umber flex items-center gap-2 mt-1">
              <Phone className="h-3.5 w-3.5 text-gold-dark" />
              {customer.phone} {customer.email ? `• ${customer.email}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-beige bg-ivory p-2 text-espresso hover:border-gold"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-beige bg-ivory/80 p-4">
            <div className="text-xs text-umber">
              {language === 'kk' ? 'Барлық тапсырыс' : 'Всего заказов'}
            </div>
            <div className="mt-1 font-display text-3xl font-semibold text-espresso">
              {orders.length}
            </div>
          </div>
          <div className="rounded-2xl border border-beige bg-ivory/80 p-4">
            <div className="text-xs text-umber">
              {language === 'kk' ? 'Жалпы сомасы' : 'Общая сумма'}
            </div>
            <div className="mt-1 font-display text-3xl font-semibold text-gold-dark">
              {formatKzt(totalSpent)}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {orders.length === 0 ? (
            <p className="text-sm text-umber">{t.adminPage.noOrders}</p>
          ) : (
            orders.map((order) => (
              <button
                key={order.id}
                type="button"
                onClick={() => onSelectOrder(order)}
                className="w-full rounded-2xl border border-beige bg-ivory/65 p-4 text-left hover:border-gold transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="espresso">
                      {order.order_number || order.id?.slice(0, 8)}
                    </Badge>
                    <Badge variant="gold">{t.adminPage.statuses[order.status]}</Badge>
                  </div>
                  <div className="mt-2 text-sm font-semibold text-espresso">
                    {t.orderPage.eventTypes[order.event_type]} • {order.venue_address}
                  </div>
                  <div className="mt-1 text-xs text-umber flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-gold-dark" />
                    {order.event_date} • {order.event_time} • {order.guests_count}{' '}
                    {t.common.guestsLabel}
                  </div>
                </div>
                <div className="font-display text-2xl font-semibold text-gold-dark shrink-0">
                  {formatKzt(order.final_total_kzt ?? order.estimated_total_kzt)}
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
