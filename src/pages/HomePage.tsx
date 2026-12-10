import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Expand,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { cateringService } from '@/services/cateringService';
import { POPULAR_SERVICES } from '@/data/mockData';
import type { EventCategory, GalleryItem, MenuItem } from '@/types/catering';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Reveal } from '@/components/ui/Reveal';
import { useAutoCarousel } from '@/hooks/useAutoCarousel';
import { buildWhatsAppUrl } from '@/utils/whatsapp';

type MenuFilter = 'all' | 'buffet' | 'coffee_break' | 'celebration' | 'national' | 'desserts';

interface SignatureSlide {
  type: EventCategory;
  titleRu: string;
  titleKk: string;
  textRu: string;
  textKk: string;
  tagsRu: string[];
  tagsKk: string[];
  image: string;
}

const SIGNATURE_SLIDES: SignatureSlide[] = [
  {
    type: 'buffet',
    titleRu: 'Фуршетные\nзакуски',
    titleKk: 'Фуршет\nтіскебасарлары',
    textRu:
      'Небольшие гастрономические композиции, в которых каждая деталь продумана — вкус, текстура и эстетика подачи.',
    textKk:
      'Әрбір деталі мұқият ойластырылған гастрономиялық туындылар — дәм, үйлесім және сәнді ұсыну.',
    tagsRu: ['Канапе', 'Тарталетки', 'Рулетики'],
    tagsKk: ['Канапе', 'Тарталетка', 'Рулеттер'],
    image: '/images/service-buffet.jpg',
  },
  {
    type: 'celebration',
    titleRu: 'Мясные и\nнациональные блюда',
    titleKk: 'Ет және\nұлттық тағамдар',
    textRu:
      'Насыщенные вкусы, отборное фермерское мясо, бесбармак и выразительная подача для главного банкетного стола.',
    textKk:
      'Қанық дәм, таңдаулы фермерлік ет, бесбармақ және басты дастарқанға арналған ерекше ұсыныс.',
    tagsRu: ['Горячее', 'Бесбармақ Royal', 'Авторская подача'],
    tagsKk: ['Ыстық тағам', 'Бесбармақ Royal', 'Шеф-ұсыныс'],
    image: '/images/gallery-national.jpg',
  },
  {
    type: 'coffee_break',
    titleRu: 'Кофе-брейки\nи выпечка',
    titleKk: 'Кофе-брейк\nжәне тоқаштар',
    textRu:
      'Свежесваренный спешелти-кофе, элитный чай и тёплые круассаны для форумов, конференций и бизнес-встреч.',
    textKk:
      'Форумдар мен іскерлік кездесулерге арналған спешелти-кофе, таңдаулы шай және жаңа піскен круассандар.',
    tagsRu: ['Спешелти-кофе', 'Круассаны', 'Макаронс'],
    tagsKk: ['Спешелти-кофе', 'Круассандар', 'Макаронс'],
    image: '/images/service-coffee.jpg',
  },
  {
    type: 'celebration',
    titleRu: 'Банкетные\nторжества',
    titleKk: 'Салтанатты\nбанкеттер',
    textRu:
      'Фарфор с золотым кантом, бежевый текстиль, хрусталь и безупречное протокольное обслуживание до 300 персон.',
    textKk:
      'Алтын жиекті фарфор, кремі тоқыма, хрусталь және 300 адамға дейін мінсіз дастарқан сервисі.',
    tagsRu: ['Қыз ұзату', 'Юбилеи', 'Гала-ужины'],
    tagsKk: ['Қыз ұзату', 'Мерейтойлар', 'Гала-кештер'],
    image: '/images/service-banquet.jpg',
  },
  {
    type: 'buffet',
    titleRu: 'Изысканные\nдесерты',
    titleKk: 'Нәзік\nдесерттер',
    textRu:
      'Авторские мини-десерты, шафрановые мильфеи и ягодные веррины, которые завершают событие сладким акцентом.',
    textKk:
      'Шараның соңын әсем түйіндейтін авторлық мини-десерттер, шафран мильфейі және жидек верриндері.',
    tagsRu: ['Мини-десерты', 'Мильфей', 'Сладкий стол'],
    tagsKk: ['Мини-десерттер', 'Мильфей', 'Тәтті үстел'],
    image: '/images/hero-catering.jpg',
  },
  {
    type: 'corporate',
    titleRu: 'Напитки и\nвыездной бар',
    titleKk: 'Сусындар және\nкөшпелі бар',
    textRu:
      'Домашние гранатовые и цитрусовые лимонады, фреши и безалкогольные коктейли в хрустальных диспенсерах.',
    textKk:
      'Хрусталь диспенсерлердегі анар мен цитрус лимонадтары, фрештер және алкогольсіз коктейльдер.',
    tagsRu: ['Лимонады', 'Фреши', 'Чайная карта'],
    tagsKk: ['Лимонадтар', 'Фрештер', 'Шай картасы'],
    image: '/images/gallery-outdoor.jpg',
  },
];

export function HomePage() {
  const { language, t } = useLanguage();

  // Intro curtain (once per browser session)
  const [showIntro, setShowIntro] = useState(() => {
    try {
      return sessionStorage.getItem('qyz_jibek_intro_seen') !== '1';
    } catch {
      return false;
    }
  });
  const [introHiding, setIntroHiding] = useState(false);

  // Signature Slider
  const [slideIdx, setSlideIdx] = useState(0);
  const [slideFading, setSlideFading] = useState(false);

  // Dynamic Catalog & Gallery
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<MenuFilter>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Quick consultation form
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactStatus, setContactStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const closeIntro = () => {
    if (introHiding || !showIntro) return;
    setIntroHiding(true);
    try {
      sessionStorage.setItem('qyz_jibek_intro_seen', '1');
    } catch {
      // ignore
    }
    window.setTimeout(() => setShowIntro(false), 850);
  };

  useEffect(() => {
    if (!showIntro) return;
    const timer = window.setTimeout(closeIntro, 1900);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showIntro]);

  useEffect(() => {
    let mounted = true;
    Promise.all([cateringService.getMenuItems(), cateringService.getGalleryItems()]).then(
      ([items, gallery]) => {
        if (!mounted) return;
        setMenuItems(items.filter((item) => item.is_available));
        setGalleryItems(gallery);
      }
    );
    return () => {
      mounted = false;
    };
  }, []);

  const changeSlide = (nextIndex: number) => {
    const normalized = (nextIndex + SIGNATURE_SLIDES.length) % SIGNATURE_SLIDES.length;
    if (normalized === slideIdx) return;
    setSlideFading(true);
    window.setTimeout(() => {
      setSlideIdx(normalized);
      setSlideFading(false);
    }, 220);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex !== null) {
        if (e.key === 'Escape') setLightboxIndex(null);
        if (e.key === 'ArrowRight') {
          setLightboxIndex((p) => (p === null ? null : (p + 1) % galleryItems.length));
        }
        if (e.key === 'ArrowLeft') {
          setLightboxIndex((p) =>
            p === null ? null : (p - 1 + galleryItems.length) % galleryItems.length
          );
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, galleryItems.length]);

  const filteredMenu = useMemo(() => {
    return activeFilter === 'all'
      ? menuItems
      : menuItems.filter((item) => item.category === activeFilter);
  }, [menuItems, activeFilter]);

  const shouldLoopMenu = filteredMenu.length > 2;
  const displayMenuItems = useMemo(
    () => (shouldLoopMenu ? [...filteredMenu, ...filteredMenu] : filteredMenu),
    [filteredMenu, shouldLoopMenu]
  );

  const shouldLoopServices = POPULAR_SERVICES.length > 1;
  const displayServices = useMemo(
    () => (shouldLoopServices ? [...POPULAR_SERVICES, ...POPULAR_SERVICES] : POPULAR_SERVICES),
    [shouldLoopServices]
  );

  const menuCarousel = useAutoCarousel({
    speedPxPerSec: 38,
    loop: shouldLoopMenu,
    enabled: filteredMenu.length > 1,
  });

  const servicesCarousel = useAutoCarousel({
    speedPxPerSec: 32,
    loop: shouldLoopServices,
    enabled: POPULAR_SERVICES.length > 1,
  });

  const filterTabs: { key: MenuFilter; label: string }[] = [
    { key: 'all', label: t.signatureMenu.categories.all },
    { key: 'buffet', label: t.signatureMenu.categories.buffet },
    { key: 'coffee_break', label: t.signatureMenu.categories.coffee_break },
    { key: 'celebration', label: t.signatureMenu.categories.celebration },
    { key: 'national', label: t.signatureMenu.categories.national },
    { key: 'desserts', label: t.signatureMenu.categories.desserts },
  ];

  const formatKzt = (value: number) =>
    `${new Intl.NumberFormat(language === 'kk' ? 'kk-KZ' : 'ru-RU').format(value)} ${t.common.kzt}`;

  const handleQuickContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim()) {
      setContactStatus('error');
      return;
    }
    setContactStatus('submitting');
    try {
      await cateringService.createContactInquiry({
        name: contactName.trim(),
        phone: contactPhone.trim(),
        message:
          contactMessage.trim() ||
          (language === 'kk'
            ? 'Басты беттен кеңес сұрау'
            : 'Запрос консультации с главной страницы'),
        language,
      });
      setContactStatus('success');
      setContactName('');
      setContactPhone('');
      setContactMessage('');
    } catch {
      setContactStatus('error');
    }
  };

  const currentSlide = SIGNATURE_SLIDES[slideIdx];
  const activeLightboxItem = lightboxIndex !== null ? galleryItems[lightboxIndex] : null;
  const advantageIcons = [UtensilsCrossed, ShieldCheck, Award, Clock];

  return (
    <div className="overflow-hidden">
      {/* 1. CHAVERSE INTRO CURTAIN */}
      {showIntro && (
        <div
          className={`fixed inset-0 z-50 bg-[#1a110e] grid place-items-center text-[#f6efe4] transition-all duration-700 ease-luxury ${
            introHiding ? 'opacity-0 invisible pointer-events-none' : 'opacity-100'
          }`}
        >
          <div
            className="absolute inset-0 bg-cover bg-center animate-slow-zoom opacity-45"
            style={{ backgroundImage: "url('/images/hero-catering.jpg')" }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(135deg, rgba(26,17,14,0.88), rgba(84,37,31,0.45))',
            }}
          />
          <div className="relative text-center px-6 animate-fade-up">
            <div className="text-[10px] uppercase tracking-[0.34em] text-gold font-medium">
              {t.brand.subtitle} · {t.common.kyzylorda}
            </div>
            <h2 className="font-display text-5xl sm:text-7xl lg:text-8xl font-light tracking-[0.24em] text-cream my-5">
              {t.brand.name}
            </h2>
            <p className="text-[10px] uppercase tracking-[0.32em] text-beige/85">
              A TABLE WORTH REMEMBERING
            </p>
          </div>
          <button
            type="button"
            onClick={closeIntro}
            className="absolute bottom-8 right-8 rounded-full border border-gold/55 bg-obsidian/50 backdrop-blur-md px-5 py-2.5 text-[10px] uppercase tracking-[0.18em] text-cream hover:bg-gold hover:text-obsidian transition-colors"
          >
            {language === 'kk' ? 'Сайтты ашу' : 'Открыть сайт'}
          </button>
        </div>
      )}

      {/* 2. MULTI-LAYER ANIMATED HERO */}
      <section
        className="relative min-h-[92vh] flex items-center justify-center text-center chaverse-hero-bg text-[#f4eadb] overflow-hidden"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - rect.left) / rect.width - 0.5) * 26;
          const py = ((e.clientY - rect.top) / rect.height - 0.5) * 20;
          e.currentTarget.style.setProperty('--px', `${px.toFixed(1)}px`);
          e.currentTarget.style.setProperty('--py', `${py.toFixed(1)}px`);
        }}
      >
        {/* Slow-moving gradient aurora blobs */}
        <div
          className="hero-aurora-blob absolute -top-24 -left-24 w-[48vw] h-[48vw] max-w-[640px] max-h-[640px] animate-pulse-soft"
          style={{ background: 'radial-gradient(circle, rgba(195,157,99,0.32), transparent 70%)' }}
          aria-hidden="true"
        />
        <div
          className="hero-aurora-blob absolute -bottom-24 -right-20 w-[44vw] h-[44vw] max-w-[600px] max-h-[600px] animate-pulse-soft"
          style={{
            background: 'radial-gradient(circle, rgba(148,35,37,0.42), transparent 70%)',
            animationDelay: '2.5s',
          }}
          aria-hidden="true"
        />

        {/* Architectural golden arch frame + soft diffused light */}
        <div
          className="absolute top-[10%] left-1/2 w-[min(86vw,540px)] h-[78%] rounded-t-[280px] border border-gold/15 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(226,197,143,0.10) 0%, rgba(148,35,37,0.14) 55%, transparent 100%)',
            boxShadow: 'inset 0 1px 40px rgba(226,197,143,0.08)',
            maskImage: 'linear-gradient(180deg, black 0%, black 70%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(180deg, black 0%, black 70%, transparent 100%)',
            transform: 'translate3d(calc(-50% + var(--px, 0px) * 0.4), calc(var(--py, 0px) * 0.4), 0)',
          }}
          aria-hidden="true"
        >
          <div className="absolute inset-3 rounded-t-[268px] border border-gold/10" />
        </div>
        {/* Banquet photography layer — full-bleed with smooth vertical mask so there is no horizontal seam */}
        <div
          className="absolute inset-[-4%] bg-cover bg-center opacity-50 mix-blend-soft-light pointer-events-none animate-slow-zoom"
          style={{
            backgroundImage: "url('/images/hero-catering.jpg')",
            maskImage:
              'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.35) 26%, rgba(0,0,0,0.88) 60%, rgba(0,0,0,0.45) 88%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.35) 26%, rgba(0,0,0,0.88) 60%, rgba(0,0,0,0.45) 88%, transparent 100%)',
          }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(36,6,8,0.16) 0%, rgba(74,14,18,0.42) 55%, rgba(22,4,5,0.96) 94%, #160405 100%)',
          }}
          aria-hidden="true"
        />
        {/* Diagonal moving light sheen */}
        <div className="hero-sheen-layer absolute inset-0 pointer-events-none" aria-hidden="true" />
        {/* Floating golden dust particles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          {[
            { left: '14%', top: '24%', size: 4, delay: '0s' },
            { left: '28%', top: '62%', size: 3, delay: '1.8s' },
            { left: '42%', top: '18%', size: 5, delay: '3.2s' },
            { left: '61%', top: '70%', size: 4, delay: '0.9s' },
            { left: '76%', top: '30%', size: 3, delay: '2.4s' },
            { left: '86%', top: '56%', size: 5, delay: '4.1s' },
          ].map((p, idx) => (
            <span
              key={idx}
              className="hero-dust absolute"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                animationDelay: p.delay,
              }}
            />
          ))}
        </div>

        <Container className="relative z-10 py-20 lg:py-28">
          <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
            <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.34em] text-gold-light font-medium">
              {t.hero.eyebrow}
            </div>

            <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl font-light leading-[0.94] tracking-[0.04em] text-cream drop-shadow-sm">
              {t.hero.titleMain}{' '}
              <span className="block italic text-gold-light mt-2">{t.hero.titleAccent}</span>
            </h1>

            <div className="text-[11px] uppercase tracking-[0.32em] text-beige/85">
              {t.brand.name} · {t.brand.subtitle}
            </div>

            <p className="max-w-xl mx-auto font-display text-lg sm:text-xl leading-relaxed text-beige/95">
              {t.hero.description}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
              <Button to="/order" variant="gold" size="lg">
                {t.hero.primaryCta}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button to="/menu" variant="outlineLight" size="lg">
                {t.hero.secondaryCta}
              </Button>
            </div>
          </div>
        </Container>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 text-[9px] uppercase tracking-[0.24em] text-sand whitespace-nowrap">
          {t.nav.buffets} · {t.nav.coffeeBreaks} · {t.nav.celebrations}
        </div>
      </section>

      {/* LUXURY INFINITE MARQUEE STRIP — seamlessly merged from Hero into lower section */}
      <div
        className="py-3.5 overflow-hidden select-none border-b border-gold/20"
        style={{
          background: 'linear-gradient(180deg, #160405 0%, #24080a 100%)',
        }}
      >
        <div className="flex w-max animate-marquee whitespace-nowrap text-[10px] sm:text-xs uppercase tracking-[0.28em] text-gold-light/90">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 pr-8">
              <span>QYZ JIBEK · ESTD 1995</span>
              <span className="text-gold">✦</span>
              <span>CATERING &amp; MEIRAMХАНА</span>
              <span className="text-gold">✦</span>
              <span>{language === 'kk' ? '1000 ҚОНАҚҚА ДЕЙІН БАНКЕТТЕР' : 'БАНКЕТЫ ДО 1000 ГОСТЕЙ'}</span>
              <span className="text-gold">✦</span>
              <span>100% ХАЛАЛ</span>
              <span className="text-gold">✦</span>
              <span>{language === 'kk' ? 'ҚЫЗЫЛОРДА · СҮЖІКОВ Т.К., 11А' : 'КЫЗЫЛОРДА · ПЕР. СУЖИКОВА, 11А'}</span>
              <span className="text-gold">✦</span>
              <span>@QYZJIBEK.KZO</span>
              <span className="text-gold">✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. CHAVERSE SIGNATURE SPLIT-SCREEN SLIDER */}
      <section
        id="signature-slider"
        className="relative min-h-[650px] lg:min-h-[82vh] bg-[#e3d6c4] text-espresso flex flex-col lg:flex-row lg:items-center overflow-hidden"
      >
        {/* Top gradient bridge blending the dark burgundy hero/marquee into the warm cream section */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-16 z-20"
          style={{
            background:
              'linear-gradient(180deg, rgba(36,8,10,0.32) 0%, rgba(227,214,196,0) 100%)',
          }}
          aria-hidden="true"
        />
        {/* Right photo layer */}
        <div
          className={`lg:absolute lg:right-0 lg:top-0 lg:w-[55%] h-72 sm:h-96 lg:h-full bg-cover bg-center transition-all duration-700 ease-luxury ${
            slideFading ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
          }`}
          style={{ backgroundImage: `url('${currentSlide.image}')` }}
        >
          <div
            className="hidden lg:block absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, #e3d6c4 0%, rgba(227,214,196,0.72) 18%, rgba(227,214,196,0.06) 58%)',
            }}
          />
        </div>

        <Container className="relative z-10 w-full py-14 lg:py-20">
          <div
            className={`max-w-xl transition-all duration-500 ease-luxury ${
              slideFading ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
            }`}
          >
            <div className="text-xs uppercase tracking-[0.28em] text-gold-dark font-semibold">
              NO. 0{slideIdx + 1} / SIGNATURE MENU
            </div>

            <h2 className="mt-4 font-display text-5xl sm:text-6xl lg:text-[4.5rem] font-normal leading-[0.98] tracking-[-0.01em] text-espresso whitespace-pre-line">
              {language === 'kk' ? currentSlide.titleKk : currentSlide.titleRu}
            </h2>

            <p className="mt-6 font-display text-xl sm:text-2xl leading-[1.55] text-cocoa/95 max-w-lg">
              {language === 'kk' ? currentSlide.textKk : currentSlide.textRu}
            </p>

            <div className="mt-8 flex flex-wrap gap-6">
              {(language === 'kk' ? currentSlide.tagsKk : currentSlide.tagsRu).map((tag) => (
                <span
                  key={tag}
                  className="border-t border-gold/80 pt-2.5 text-xs uppercase tracking-[0.18em] text-espresso/85 font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button to={`/order?type=${currentSlide.type}`} variant="primary">
                {t.formats.quickOrder}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button to="/buffets" variant="secondary">
                {t.common.learnMore}
              </Button>
            </div>

            <div className="mt-9 flex items-center gap-3.5">
              <button
                type="button"
                onClick={() => changeSlide(slideIdx - 1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-dark/60 text-espresso hover:bg-wine hover:border-wine hover:text-cream transition-colors"
                aria-label="Previous slide"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <span className="text-[11px] tracking-[0.2em] text-umber font-medium">
                0{slideIdx + 1} — 0{SIGNATURE_SLIDES.length}
              </span>
              <button
                type="button"
                onClick={() => changeSlide(slideIdx + 1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-dark/60 text-espresso hover:bg-wine hover:border-wine hover:text-cream transition-colors"
                aria-label="Next slide"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
              <div className="ml-2 hidden sm:flex items-center gap-1.5">
                {SIGNATURE_SLIDES.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => changeSlide(i)}
                    aria-label={`Slide ${i + 1}`}
                    className={`h-0.5 transition-all duration-300 ${
                      i === slideIdx ? 'w-8 bg-wine' : 'w-5 bg-sand'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 4. MENU SELECTION (OUR SELECTION) */}
      <section id="menu" className="py-20 lg:py-28 light-burgundy-veil">
        <Container>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <span className="text-[10px] uppercase tracking-[0.34em] text-gold-dark font-semibold">
                {t.signatureMenu.eyebrow}
              </span>
              <h2 className="mt-3 font-display text-4xl sm:text-6xl font-normal leading-[0.95] text-espresso">
                {t.signatureMenu.title}
              </h2>
            </div>
            <div className="flex flex-col items-start lg:items-end gap-4">
              <p className="max-w-sm font-display text-base sm:text-lg text-umber leading-relaxed lg:text-right">
                {t.signatureMenu.subtitle}
              </p>
              <Button to="/menu" variant="secondary" size="sm">
                {t.signatureMenu.viewFullCatalog}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2.5">
              {filterTabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setActiveFilter(tab.key);
                    menuCarousel.resetScroll();
                  }}
                  className={`rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-all duration-300 ${
                    activeFilter === tab.key
                      ? 'bg-espresso text-cream shadow-luxury-sm'
                      : 'bg-ivory text-cocoa border border-sand/60 hover:border-gold'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5 self-end sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => menuCarousel.scrollByDirection('left')}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-dark/60 bg-ivory text-espresso hover:bg-wine hover:border-wine hover:text-cream transition-colors"
                aria-label="Предыдущие блюда"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => menuCarousel.scrollByDirection('right')}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-dark/60 bg-ivory text-espresso hover:bg-wine hover:border-wine hover:text-cream transition-colors"
                aria-label="Следующие блюда"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            ref={menuCarousel.trackRef}
            {...menuCarousel.trackProps}
            className={`flex gap-6 overflow-x-auto no-scrollbar pb-4 select-none ${
              menuCarousel.isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {displayMenuItems.map((item, idx) => (
              <article
                key={`${item.id}-${idx}`}
                className="luxury-card group flex shrink-0 w-[84vw] sm:w-[350px] lg:w-[375px] flex-col overflow-hidden bg-ivory"
              >
                <div className="relative h-64 overflow-hidden bg-sand">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={item.image_url}
                    alt={language === 'kk' ? item.name_kk : item.name_ru}
                    className="h-full w-full object-cover transition-transform duration-700 ease-luxury group-hover:scale-105"
                  />
                  {item.is_halal && (
                    <div className="absolute top-3.5 right-3.5">
                      <Badge variant="espresso">{t.common.halalBadge}</Badge>
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-display text-2xl font-medium text-espresso leading-snug">
                      {language === 'kk' ? item.name_kk : item.name_ru}
                    </h3>
                    <p className="mt-2 font-display text-base text-umber leading-relaxed">
                      {language === 'kk' ? item.description_kk : item.description_ru}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-beige flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-gold-dark font-semibold">
                      {item.weight_grams} {t.common.grams} · {t.common.minOrder}{' '}
                      {item.min_order_qty} {t.common.pcs}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="font-display text-2xl font-semibold text-wine">
                        {formatKzt(item.price_kzt)}
                      </span>
                      <Link
                        to={`/order?dish=${item.slug}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gold/60 bg-cream text-espresso hover:bg-wine hover:border-wine hover:text-cream transition-colors"
                        aria-label={t.hero.primaryCta}
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* 5. DARK ARCHITECTURAL SERVICES (WHAT WE CREATE + POPULAR PACKAGES) */}
      <section
        id="services"
        className="py-20 lg:py-28 text-[#f2e7d7]"
        style={{
          background:
            'radial-gradient(circle at 85% 20%, rgba(195,157,99,0.14), transparent 42%), linear-gradient(145deg, #2a080a 0%, #5c1216 55%, #1f0607 100%)',
        }}
      >
        <Container>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <div>
              <span className="text-[10px] uppercase tracking-[0.34em] text-gold font-medium">
                {t.formats.eyebrow}
              </span>
              <h2 className="mt-3 font-display text-4xl sm:text-6xl font-normal leading-[0.95] text-cream">
                {t.formats.title}
              </h2>
            </div>
            <p className="max-w-sm font-display text-base sm:text-lg text-sand leading-relaxed">
              {t.formats.subtitle}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 border-y border-gold/30">
            {[
              {
                num: '01 / BUFFET',
                title: t.formats.buffetTitle,
                desc: t.formats.buffetDesc,
                price: t.formats.buffetPrice,
                to: '/buffets',
                orderTo: '/order?type=buffet',
              },
              {
                num: '02 / COFFEE BREAK',
                title: t.formats.coffeeTitle,
                desc: t.formats.coffeeDesc,
                price: t.formats.coffeePrice,
                to: '/coffee-breaks',
                orderTo: '/order?type=coffee_break',
              },
              {
                num: '03 / CELEBRATION',
                title: t.formats.celebrationTitle,
                desc: t.formats.celebrationDesc,
                price: t.formats.celebrationPrice,
                to: '/celebrations',
                orderTo: '/order?type=celebration',
              },
              {
                num: '04 / CORPORATE',
                title: t.orderPage.eventTypes.corporate,
                desc: t.popularServices.subtitle,
                price: 'от 12 000 ₸ / чел.',
                to: '/menu',
                orderTo: '/order?type=corporate',
              },
            ].map((srv, idx) => (
              <div
                key={srv.num}
                className={`p-7 lg:py-10 flex flex-col justify-between gap-6 hover:bg-gold/5 transition-colors ${
                  idx < 3 ? 'lg:border-r lg:border-gold/25' : ''
                } border-b lg:border-b-0 border-gold/25 last:border-b-0`}
              >
                <div>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-gold">
                    {srv.num}
                  </span>
                  <h3 className="mt-4 font-display text-3xl font-normal text-cream">
                    {srv.title}
                  </h3>
                  <p className="mt-3 text-xs sm:text-sm leading-relaxed text-sand/90">
                    {srv.desc}
                  </p>
                </div>
                <div className="space-y-3 pt-2">
                  <div className="text-xs font-semibold text-gold-light">{srv.price}</div>
                  <div className="flex items-center gap-3">
                    <Link
                      to={srv.to}
                      className="text-[10px] uppercase tracking-[0.18em] text-cream hover:text-gold-light transition-colors"
                    >
                      {t.common.learnMore} →
                    </Link>
                    <Link
                      to={srv.orderTo}
                      className="rounded-full border border-gold/60 px-3.5 py-1 text-[10px] uppercase tracking-[0.15em] text-gold-light hover:bg-gold hover:text-obsidian transition-colors"
                    >
                      {t.formats.quickOrder}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Popular turnkey service packages — single-row smooth carousel */}
          <div className="mt-14 mb-5 flex items-center justify-between gap-4">
            <span className="text-[10px] uppercase tracking-[0.28em] text-gold-light font-semibold">
              {t.popularServices.eyebrow}
            </span>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => servicesCarousel.scrollByDirection('left')}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 bg-obsidian/60 text-cream hover:bg-gold hover:border-gold hover:text-obsidian transition-colors"
                aria-label="Предыдущие услуги"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => servicesCarousel.scrollByDirection('right')}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 bg-obsidian/60 text-cream hover:bg-gold hover:border-gold hover:text-obsidian transition-colors"
                aria-label="Следующие услуги"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            ref={servicesCarousel.trackRef}
            {...servicesCarousel.trackProps}
            className={`flex gap-6 overflow-x-auto no-scrollbar pb-3 select-none ${
              servicesCarousel.isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {displayServices.map((service, idx) => {
              const title = language === 'kk' ? service.title_kk : service.title_ru;
              const subtitle = language === 'kk' ? service.subtitle_kk : service.subtitle_ru;
              const priceLabel =
                language === 'kk' ? service.price_label_kk : service.price_label_ru;
              const includes = language === 'kk' ? service.includes_kk : service.includes_ru;

              return (
                <article
                  key={`${service.id}-${idx}`}
                  className="flex shrink-0 w-[86vw] sm:w-[490px] lg:w-[540px] flex-col sm:flex-row overflow-hidden rounded-2xl border border-gold/30 bg-obsidian/70 hover:border-gold/70 transition-colors"
                >
                  <div className="sm:w-2/5 aspect-[4/3] sm:aspect-auto overflow-hidden shrink-0">
                    <img
                      loading="lazy"
                      decoding="async"
                      src={service.image_url}
                      alt={title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-6 flex flex-1 flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="gold">{priceLabel}</Badge>
                        <span className="text-xs text-sand">
                          {t.common.minLabel} {service.min_guests} {t.common.guestsLabel}
                        </span>
                      </div>
                      <h3 className="font-display text-2xl font-medium text-cream">{title}</h3>
                      <p className="text-xs text-sand/90 leading-relaxed">{subtitle}</p>
                      <ul className="space-y-1 pt-1">
                        {includes.map((point) => (
                          <li key={point} className="flex items-center gap-2 text-xs text-beige/90">
                            <Check className="h-3.5 w-3.5 text-gold-light shrink-0" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-gold/20">
                      <Button
                        to={`/order?services=${encodeURIComponent(
                          service.event_type === 'buffet'
                            ? 'buffet-canapes,buffet-cold-appetizers,buffet-waiters'
                            : service.slug
                        )}&type=${service.event_type}`}
                        variant="gold"
                        size="sm"
                      >
                        {t.popularServices.orderServiceCta}
                      </Button>
                      <Link
                        to={service.target_route}
                        className="text-[11px] uppercase tracking-[0.14em] text-sand hover:text-gold-light"
                      >
                        {t.popularServices.detailsCta}
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 6. ASYMMETRIC BENTO GALLERY (VISUAL STORIES) */}
      <section id="gallery" className="py-20 lg:py-28 bg-[#e8ded0]">
        <Container>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-[10px] uppercase tracking-[0.34em] text-gold-dark font-semibold">
                {t.gallerySection.eyebrow}
              </span>
              <h2 className="mt-3 font-display text-4xl sm:text-6xl font-normal leading-[0.95] text-espresso">
                {t.gallerySection.title}
              </h2>
            </div>
            <div className="flex flex-col items-start lg:items-end gap-4">
              <p className="max-w-sm font-display text-base sm:text-lg text-umber leading-relaxed lg:text-right">
                {t.gallerySection.subtitle}
              </p>
              <Button to="/gallery" variant="secondary" size="sm">
                {t.gallerySection.viewAll}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_0.8fr] lg:grid-rows-[235px_235px]">
            {galleryItems.slice(0, 5).map((photo, idx) => {
              const title = language === 'kk' ? photo.title_kk : photo.title_ru;
              const loc =
                language === 'kk' ? photo.event_location_kk : photo.event_location_ru;
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className={`group relative overflow-hidden rounded-xl border border-gold/25 bg-obsidian text-left focus:outline-none focus:ring-2 focus:ring-gold ${
                    idx === 0 ? 'sm:col-span-2 lg:col-span-1 lg:row-span-2 min-h-[260px]' : 'h-60 lg:h-auto'
                  }`}
                >
                  <img
                    loading="lazy"
                    decoding="async"
                    src={photo.image_url}
                    alt={title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-luxury group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(31,20,17,0) 45%, rgba(31,20,17,0.88) 100%)',
                    }}
                  />
                  <div className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-gold/45 bg-obsidian/65 text-gold-light opacity-0 group-hover:opacity-100 transition-opacity">
                    <Expand className="h-4 w-4" />
                  </div>
                  <div className="absolute bottom-3.5 left-4 right-4 text-cream">
                    <div className="text-[10px] uppercase tracking-[0.16em] text-gold-light">
                      {loc}
                    </div>
                    <div className="mt-0.5 font-display text-lg font-medium leading-snug">
                      {title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 7. ABOUT & ADVANTAGES (THE ART OF HOSPITALITY) */}
      <section id="about" className="py-20 lg:py-28 bg-ivory">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <Reveal className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-gold/30 shadow-luxury h-[460px] sm:h-[540px]">
                <img
                  loading="lazy"
                  decoding="async"
                  src="/images/chef-craft.jpg"
                  alt="QYZ JIBEK — Искусство кейтеринга"
                  className="h-full w-full object-cover"
                />
              </div>
            </Reveal>

            <div className="lg:col-span-7 space-y-6">
              <span className="text-[10px] uppercase tracking-[0.34em] text-gold-dark font-semibold">
                {t.advantages.eyebrow}
              </span>
              <h2 className="font-display text-4xl sm:text-6xl font-normal leading-[0.95] text-espresso">
                {t.advantages.title}
              </h2>
              <p className="font-display text-lg text-umber leading-relaxed max-w-xl">
                {t.advantages.body}
              </p>

              <div className="grid gap-4 sm:grid-cols-2 pt-2">
                {t.advantages.items.map((item, idx) => {
                  const Icon = advantageIcons[idx % advantageIcons.length];
                  return (
                    <div
                      key={item.title}
                      className="rounded-xl border border-beige bg-cream/85 p-5 space-y-2"
                    >
                      <Icon className="h-4 w-4 text-gold-dark" />
                      <h3 className="font-display text-xl font-semibold text-espresso">
                        {item.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-umber">{item.text}</p>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2">
                <Button to="/order" variant="primary" size="lg">
                  {t.hero.primaryCta}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 8. CONTACT & QUICK INQUIRY (LET'S MAKE IT MEMORABLE) */}
      <section
        id="contact"
        className="py-20 lg:py-28"
        style={{
          background:
            'radial-gradient(circle at 50% 0%, rgba(148,35,37,0.10), transparent 55%), linear-gradient(180deg, #f3e9e2 0%, #e4d1c8 100%)',
        }}
      >
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="text-[10px] uppercase tracking-[0.34em] text-wine font-semibold">
                {t.contactsSection.eyebrow}
              </span>
              <h2 className="font-display text-4xl sm:text-6xl font-normal leading-[0.95] text-espresso">
                {t.contactsSection.title}
              </h2>
              <p className="font-display text-lg text-cocoa leading-relaxed">
                {t.contactsSection.subtitle}
              </p>

              <div className="grid gap-3.5 sm:grid-cols-2 text-sm">
                <div className="rounded-xl border border-sand bg-ivory/80 p-4 space-y-1">
                  <MapPin className="h-4 w-4 text-wine" />
                  <div className="text-[11px] uppercase tracking-wider text-umber">
                    {t.contactsSection.addressLabel}
                  </div>
                  <div className="font-medium text-espresso">{t.contactsSection.addressValue}</div>
                </div>
                <a
                  href="tel:+77026234498"
                  className="rounded-xl border border-sand bg-ivory/80 p-4 space-y-1 hover:border-wine transition-colors"
                >
                  <Phone className="h-4 w-4 text-wine" />
                  <div className="text-[11px] uppercase tracking-wider text-umber">
                    {t.contactsSection.phoneLabel}
                  </div>
                  <div className="font-semibold text-espresso">{t.contactsSection.phoneValue}</div>
                </a>
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-sand bg-ivory/80 p-4 space-y-1 hover:border-wine transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-wine" />
                  <div className="text-[11px] uppercase tracking-wider text-umber">
                    {t.contactsSection.whatsappLabel}
                  </div>
                  <div className="font-semibold text-espresso">
                    {t.contactsSection.whatsappValue}
                  </div>
                </a>
                <a
                  href="mailto:qyzjibekcatering@gmail.com"
                  className="rounded-xl border border-sand bg-ivory/80 p-4 space-y-1 hover:border-wine transition-colors"
                >
                  <Mail className="h-4 w-4 text-wine" />
                  <div className="text-[11px] uppercase tracking-wider text-umber">
                    {t.contactsSection.emailLabel}
                  </div>
                  <div className="font-semibold text-espresso">{t.contactsSection.emailValue}</div>
                </a>
                <a
                  href="https://www.instagram.com/qyzjibek.kzo"
                  target="_blank"
                  rel="noreferrer"
                  className="sm:col-span-2 rounded-xl border border-gold/50 bg-ivory/90 p-4 flex items-center justify-between hover:border-wine transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Instagram className="h-5 w-5 text-wine" />
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-umber">
                        Instagram · Qyz Jibek Kyzylorda
                      </div>
                      <div className="font-semibold text-espresso">@qyzjibek.kzo</div>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-wine" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <form
                onSubmit={handleQuickContactSubmit}
                className="rounded-2xl border border-gold/40 bg-ivory p-7 sm:p-9 shadow-luxury space-y-4"
              >
                <h3 className="font-display text-3xl font-medium text-espresso">
                  {t.contactsSection.formTitle}
                </h3>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder={t.contactsSection.namePlaceholder}
                  className="w-full rounded-xl border border-sand bg-cream/70 px-4 py-3 text-sm text-espresso placeholder:text-umber/70 focus:border-gold focus:outline-none"
                />
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder={t.contactsSection.phonePlaceholder}
                  className="w-full rounded-xl border border-sand bg-cream/70 px-4 py-3 text-sm text-espresso placeholder:text-umber/70 focus:border-gold focus:outline-none"
                />
                <textarea
                  rows={3}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder={t.contactsSection.messagePlaceholder}
                  className="w-full rounded-xl border border-sand bg-cream/70 px-4 py-3 text-sm text-espresso placeholder:text-umber/70 focus:border-gold focus:outline-none resize-none"
                />
                {contactStatus === 'success' && (
                  <div className="rounded-xl border border-gold/50 bg-gold/15 px-4 py-3 text-sm text-espresso">
                    {t.contactsSection.successMessage}
                  </div>
                )}
                {contactStatus === 'error' && (
                  <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
                    {t.contactsSection.errorMessage}
                  </div>
                )}
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full bg-wine border-wine hover:bg-obsidian"
                  disabled={contactStatus === 'submitting'}
                >
                  <Send className="h-4 w-4" />
                  {contactStatus === 'submitting'
                    ? t.contactsSection.submittingCta
                    : t.contactsSection.submitCta}
                </Button>
              </form>
            </div>
          </div>
        </Container>
      </section>

      {/* GALLERY LIGHTBOX MODAL */}
      {activeLightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/90 p-4 backdrop-blur-md"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-2xl border border-gold/45 bg-espresso overflow-hidden shadow-luxury"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-obsidian/75 text-cream hover:text-gold-light"
              aria-label="Close gallery preview"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative aspect-[16/10] bg-obsidian">
              <img
                src={activeLightboxItem.image_url}
                alt={
                  language === 'kk'
                    ? activeLightboxItem.title_kk
                    : activeLightboxItem.title_ru
                }
                className="h-full w-full object-cover"
              />
              {galleryItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((p) =>
                        p === null ? 0 : (p - 1 + galleryItems.length) % galleryItems.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-obsidian/75 text-cream hover:text-gold-light"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((p) => (p === null ? 0 : (p + 1) % galleryItems.length))
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-obsidian/75 text-cream hover:text-gold-light"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-cream">
              <div>
                <div className="text-xs uppercase tracking-[0.16em] text-gold-light">
                  {language === 'kk'
                    ? activeLightboxItem.event_location_kk
                    : activeLightboxItem.event_location_ru}{' '}
                  · {activeLightboxItem.guests_count} {t.gallerySection.guestsSuffix}
                </div>
                <h3 className="mt-1 font-display text-2xl font-medium">
                  {language === 'kk'
                    ? activeLightboxItem.title_kk
                    : activeLightboxItem.title_ru}
                </h3>
              </div>
              <Button to="/order" variant="gold" size="sm">
                {t.hero.primaryCta}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
