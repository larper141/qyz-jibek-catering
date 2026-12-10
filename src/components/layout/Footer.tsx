import { Link } from 'react-router-dom';
import { Clock, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { buildWhatsAppUrl } from '@/utils/whatsapp';
import { Container } from '@/components/ui/Container';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="qyz-jibek-gradient text-beige border-t border-gold/30">
      <Container className="py-16 lg:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border border-gold/60 bg-[#942325] shadow-luxury-sm">
                <img
                  src="/images/qyz-jibek-logo.jpg"
                  alt="QYZ JIBEK group | estd - 1995"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <div>
                <p className="font-display text-2xl tracking-[0.14em] text-cream leading-none">
                  {t.brand.name}
                </p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-gold-light mt-1">
                  {t.brand.subtitle}
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-sand/90">{t.footer.tagline}</p>
            <span className="inline-block rounded-full border border-gold/40 px-3 py-1 text-[11px] uppercase tracking-[0.15em] text-gold-light">
              {t.common.halalBadge}
            </span>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-display text-xl text-cream mb-4">{t.footer.navigationTitle}</h3>
            <ul className="space-y-2.5 text-sm text-sand/90">
              <li>
                <Link to="/" className="hover:text-gold-light transition-colors">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link to="/menu" className="hover:text-gold-light transition-colors">
                  {t.nav.menu}
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-gold-light transition-colors">
                  {t.nav.gallery}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-gold-light transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link to="/contacts" className="hover:text-gold-light transition-colors">
                  {t.nav.contacts}
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-gold-light transition-colors">
                  {t.nav.admin}
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-display text-xl text-cream mb-4">{t.footer.servicesTitle}</h3>
            <ul className="space-y-2.5 text-sm text-sand/90">
              <li>
                <Link to="/buffets" className="hover:text-gold-light transition-colors">
                  {t.nav.buffets}
                </Link>
              </li>
              <li>
                <Link to="/coffee-breaks" className="hover:text-gold-light transition-colors">
                  {t.nav.coffeeBreaks}
                </Link>
              </li>
              <li>
                <Link to="/celebrations" className="hover:text-gold-light transition-colors">
                  {t.nav.celebrations}
                </Link>
              </li>
              <li>
                <Link to="/order" className="text-gold-light hover:underline">
                  {t.nav.order}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contacts */}
          <div>
            <h3 className="font-display text-xl text-cream mb-4">{t.footer.contactsTitle}</h3>
            <ul className="space-y-3 text-sm text-sand/90">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-gold-light shrink-0 mt-0.5" />
                <span>{t.footer.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-gold-light shrink-0" />
                <a href="tel:+77026234498" className="hover:text-gold-light transition-colors">
                  {t.common.callUs}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="h-4 w-4 text-gold-light shrink-0" />
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold-light transition-colors"
                >
                  WhatsApp: +7 (702) 623-44-98
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Instagram className="h-4 w-4 text-gold-light shrink-0" />
                <a
                  href="https://www.instagram.com/qyzjibek.kzo"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-gold-light transition-colors"
                >
                  @qyzjibek.kzo
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-gold-light shrink-0" />
                <a href="mailto:qyzjibekcatering@gmail.com" className="hover:text-gold-light transition-colors">
                  qyzjibekcatering@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-gold-light shrink-0" />
                <span>{t.footer.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-cocoa/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-sand/70">
          <p>{t.footer.rights}</p>
          <p>{t.brand.city}</p>
        </div>
      </Container>
    </footer>
  );
}
