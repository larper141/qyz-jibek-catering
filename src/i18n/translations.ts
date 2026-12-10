import type { Language } from '@/types/catering';

export interface TranslationSchema {
  brand: {
    name: string;
    subtitle: string;
    city: string;
  };
  nav: {
    home: string;
    buffets: string;
    smartBuffet: string;
    coffeeBreaks: string;
    celebrations: string;
    menu: string;
    gallery: string;
    order: string;
    about: string;
    contacts: string;
    admin: string;
    servicesLabel: string;
  };
  common: {
    orderCta: string;
    exploreMenu: string;
    learnMore: string;
    fromPrice: string;
    perPerson: string;
    halalBadge: string;
    grams: string;
    minOrder: string;
    pcs: string;
    kzt: string;
    requestQuote: string;
    callUs: string;
    kyzylorda: string;
    guestsLabel: string;
    minLabel: string;
  };
  hero: {
    eyebrow: string;
    titleMain: string;
    titleAccent: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    badgeExperience: string;
    badgeHalal: string;
  };
  stats: {
    eventsCount: string;
    eventsLabel: string;
    yearsCount: string;
    yearsLabel: string;
    guestsCount: string;
    guestsLabel: string;
    halalValue: string;
    halalLabel: string;
  };
  advantages: {
    eyebrow: string;
    title: string;
    body: string;
    items: {
      title: string;
      text: string;
    }[];
  };
  formats: {
    eyebrow: string;
    title: string;
    subtitle: string;
    buffetTitle: string;
    buffetDesc: string;
    buffetPrice: string;
    coffeeTitle: string;
    coffeeDesc: string;
    coffeePrice: string;
    celebrationTitle: string;
    celebrationDesc: string;
    celebrationPrice: string;
    quickOrder: string;
  };
  popularServices: {
    eyebrow: string;
    title: string;
    subtitle: string;
    orderServiceCta: string;
    detailsCta: string;
    viewAllMenuCta: string;
  };
  signatureMenu: {
    eyebrow: string;
    title: string;
    subtitle: string;
    viewFullCatalog: string;
    categories: {
      all: string;
      buffet: string;
      coffee_break: string;
      celebration: string;
      national: string;
      desserts: string;
    };
  };
  gallerySection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    viewAll: string;
    guestsSuffix: string;
  };
  process: {
    eyebrow: string;
    title: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    step4Title: string;
    step4Desc: string;
  };
  testimonials: {
    eyebrow: string;
    title: string;
  };
  contactsSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    addressLabel: string;
    addressValue: string;
    phoneLabel: string;
    phoneValue: string;
    whatsappLabel: string;
    whatsappValue: string;
    emailLabel: string;
    emailValue: string;
    hoursLabel: string;
    hoursValue: string;
    allContactsCta: string;
    formTitle: string;
    namePlaceholder: string;
    phonePlaceholder: string;
    messagePlaceholder: string;
    submitCta: string;
    submittingCta: string;
    successMessage: string;
    errorMessage: string;
  };
  ctaBanner: {
    eyebrow: string;
    title: string;
    subtitle: string;
    buttonPrimary: string;
    buttonSecondary: string;
  };
  footer: {
    tagline: string;
    navigationTitle: string;
    servicesTitle: string;
    contactsTitle: string;
    address: string;
    hours: string;
    rights: string;
  };
  buffetsPage: {
    eyebrow: string;
    titleMain: string;
    titleAccent: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    tablesEyebrow: string;
    tablesTitle: string;
    tablesSubtitle: string;
    servicesEyebrow: string;
    servicesTitle: string;
    servicesSubtitle: string;
    filterAll: string;
    subcategories: {
      canapes: string;
      cold_appetizers: string;
      desserts: string;
      drinks: string;
      fruit_compositions: string;
      buffet_decor: string;
      waiter_service: string;
    };
    orderBuffetBtn: string;
    editInAdminHint: string;
    calculatorEyebrow: string;
    calculatorTitle: string;
    calculatorSubtitle: string;
    guestsInputLabel: string;
    selectedComponentsLabel: string;
    estimatedTotalLabel: string;
    orderWithEstimateBtn: string;
  };
  orderPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    stepOf: string;
    prevStepBtn: string;
    nextStepBtn: string;
    editStepBtn: string;
    steps: {
      step1: string;
      step2: string;
      step3: string;
      step4: string;
      step5: string;
      step6: string;
    };
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    step3FilterAll: string;
    step3FilterFood: string;
    step3FilterDrinks: string;
    step4Title: string;
    step4Desc: string;
    step5Title: string;
    step5Desc: string;
    step6Title: string;
    step6Desc: string;
    eventTypeLabel: string;
    eventTypes: {
      buffet: string;
      coffee_break: string;
      celebration: string;
      corporate: string;
    };
    eventDescriptions: {
      buffet: string;
      coffee_break: string;
      celebration: string;
    };
    customerNameLabel: string;
    customerPhoneLabel: string;
    customerEmailLabel: string;
    eventDateLabel: string;
    eventTimeLabel: string;
    guestsCountLabel: string;
    venueAddressLabel: string;
    venuePlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    summaryTitle: string;
    summaryEventBlock: string;
    summaryDishesBlock: string;
    summaryExtrasBlock: string;
    summaryClientBlock: string;
    noDishesSelected: string;
    noExtrasSelected: string;
    estimatedLabel: string;
    submitBtn: string;
    submittingBtn: string;
    successTitle: string;
    successBody: string;
    orderNumberLabel: string;
    dbConfirmedBadge: string;
    newOrderBtn: string;
    viewInAdminBtn: string;
    errors: {
      selectService: string;
      fillEventDetails: string;
      minGuests: string;
      fillClientContacts: string;
      invalidPhone: string;
      supabaseNotConfigured: string;
      supabaseSaveFailed: string;
    };
  };
  adminPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    storageSupabase: string;
    storageLocal: string;
    authTitle: string;
    authSubtitle: string;
    authEmailLabel: string;
    authPasswordLabel: string;
    authLoginBtn: string;
    authLoggingIn: string;
    authLogoutBtn: string;
    authRoleHint: string;
    authEnvMissingTitle: string;
    authEnvMissingBody: string;
    sections: {
      overview: string;
      new_orders: string;
      orders: string;
      customers: string;
      calendar: string;
      menu: string;
      services: string;
      prices: string;
      employees: string;
      gallery: string;
      finance: string;
      settings: string;
    };
    searchPlaceholder: string;
    allStatuses: string;
    allEventTypes: string;
    sortNewest: string;
    sortEventDate: string;
    sortAmountDesc: string;
    sortGuestsDesc: string;
    savePriceBtn: string;
    savedBadge: string;
    activeLabel: string;
    hiddenLabel: string;
    noOrders: string;
    noPayments: string;
    noEmployees: string;
    statusLabel: string;
    editOrderAndEstimate: string;
    viewHistory: string;
    statuses: {
      new: string;
      reviewing: string;
      negotiation: string;
      confirmed: string;
      completed: string;
      cancelled: string;
    };
    paymentStatuses: {
      pending: string;
      paid: string;
      refunded: string;
      failed: string;
    };
    viewBuffetsLink: string;
  };
  stageStub: {
    badge: string;
    titlePrefix: string;
    description: string;
    backHome: string;
  };
}

export const translations: Record<Language, TranslationSchema> = {
  ru: {
    brand: {
      name: 'QYZ JIBEK',
      subtitle: 'Catering & Meiramхана · estd 1995',
      city: 'Кызылорда, Казахстан',
    },
    nav: {
      home: 'Главная',
      buffets: 'Фуршеты',
      smartBuffet: 'Подобрать фуршет',
      coffeeBreaks: 'Кофе-брейки',
      celebrations: 'Праздничные мероприятия',
      menu: 'Каталог меню',
      gallery: 'Галерея',
      order: 'Оформление заказа',
      about: 'О компании',
      contacts: 'Контакты',
      admin: 'Админ-панель',
      servicesLabel: 'Направления',
    },
    common: {
      orderCta: 'Заказать мероприятие',
      exploreMenu: 'Каталог меню',
      learnMore: 'Подробнее',
      fromPrice: 'от',
      perPerson: 'на персону',
      halalBadge: '100% Халал',
      grams: 'г',
      minOrder: 'Мин. заказ:',
      pcs: 'шт.',
      kzt: '₸',
      requestQuote: 'Рассчитать меню',
      callUs: '+7 (702) 623-44-98',
      kyzylorda: 'Кызылорда',
      guestsLabel: 'гостей',
      minLabel: 'от',
    },
    hero: {
      eyebrow: 'Премиальный кейтеринг в Кызылорде',
      titleMain: 'Организация мероприятий',
      titleAccent: 'и кейтеринг',
      description:
        'Выездное ресторанное обслуживание уровня luxury в Кызылорде. Соединяем традиции казахского дастархана, эстетику высокой кухни и безупречный банкетный сервис.',
      primaryCta: 'Заказать мероприятие',
      secondaryCta: 'Смотреть меню',
      badgeExperience: 'Фарфор, хрусталь и золотая сервировка',
      badgeHalal: 'Сертифицированная кухня Халяль',
    },
    stats: {
      eventsCount: '480+',
      eventsLabel: 'Безупречных мероприятий в Кызылорде и области',
      yearsCount: '9 лет',
      yearsLabel: 'Опыта в премиальном выездном сервисе',
      guestsCount: '52 000+',
      guestsLabel: 'Гостей оценили подачу и вкус наших блюд',
      halalValue: '100%',
      halalLabel: 'Контроль качества Халал и фермерских продуктов',
    },
    advantages: {
      eyebrow: 'Наши преимущества',
      title: 'Почему премиальные события Кызылорды доверяют QYZ JIBEK',
      body: 'Мы проектируем атмосферу статуса и гостеприимства: от камерных переговоров на левом берегу до гала-ужинов и тоев на 300 персон.',
      items: [
        {
          title: 'Многолетний опыт',
          text: 'Работаем в ресторанном обслуживании и кейтеринге с 1995 года.',
        },
        {
          title: 'Индивидуальный подход',
          text: 'Согласуем формат, состав меню и подачу под ваше событие.',
        },
        {
          title: 'Разнообразное меню',
          text: 'Национальные блюда, европейская кухня и готовые фуршетные сеты.',
        },
        {
          title: 'Профессиональное обслуживание',
          text: 'Помогаем организовать сервировку и обслуживание гостей.',
        },
        {
          title: 'Контроль качества',
          text: 'Внимание к продуктам, приготовлению и безопасности питания.',
        },
        {
          title: 'Мероприятия разных форматов',
          text: 'Кофе-брейки, корпоративные обеды, свадьбы и банкеты.',
        },
      ],
    },
    formats: {
      eyebrow: 'Три ключевых направления',
      title: 'Форматы для любого повода',
      subtitle:
        'Продуманные гастрономические сценарии для деловых переговоров, светских приёмов и знаковых семейных дат.',
      buffetTitle: 'Фуршеты',
      buffetDesc:
        'Изысканные канапе, авторские тарталетки, гастро-станции и многоярусная подача для презентаций, выставок и welcome-зон.',
      buffetPrice: 'от 8 500 ₸ / чел.',
      coffeeTitle: 'Кофе-брейки',
      coffeeDesc:
        'Спешелти-кофе, элитные сорта чая, тёплая французская выпечка и десерты для форумов, конференций и бизнес-встреч.',
      coffeePrice: 'от 4 500 ₸ / чел.',
      celebrationTitle: 'Праздничные мероприятия',
      celebrationDesc:
        'Банкеты, Қыз ұзату, юбилеи и гала-ужины с полной банкетной мебелью, шеф-подачей национальных и европейских блюд.',
      celebrationPrice: 'от 16 000 ₸ / чел.',
      quickOrder: 'Заказать',
    },
    popularServices: {
      eyebrow: 'Популярные услуги',
      title: 'Готовые решения для вашего мероприятия',
      subtitle:
        'Выберите сбалансированный пакет с прозрачной ценой за персону или адаптируйте состав под формат вашего торжества.',
      orderServiceCta: 'Выбрать и заказать',
      detailsCta: 'Подробнее об услуге',
      viewAllMenuCta: 'Смотреть всё меню',
    },
    signatureMenu: {
      eyebrow: 'Авторская коллекция',
      title: 'Избранные позиции меню',
      subtitle:
        'Сбалансированное сочетание европейской классики и благородной казахской кухни в современной подаче.',
      viewFullCatalog: 'Открыть весь каталог меню',
      categories: {
        all: 'Все избранные',
        buffet: 'Фуршет',
        coffee_break: 'Кофе-брейк',
        celebration: 'Банкет',
        national: 'Национальная кухня',
        desserts: 'Десерты',
      },
    },
    gallerySection: {
      eyebrow: 'Галерея фотографий',
      title: 'Атмосфера наших мероприятий в Кызылорде',
      subtitle:
        'Реальные выездные банкеты, деловые форумы и эстетичные фуршеты — нажмите на любое фото для детального просмотра.',
      viewAll: 'Открыть всю галерею',
      guestsSuffix: 'персон',
    },
    process: {
      eyebrow: 'Алгоритм работы',
      title: 'Четыре шага до идеального события',
      step1Title: 'Заявка и бриф',
      step1Desc:
        'Уточняем формат, дату, локацию в Кызылорде, бюджет и пожелания по кухне.',
      step2Title: 'Персональное меню',
      step2Desc:
        'Составляем смету, подборку блюд и концепцию сервировки за 30 минут.',
      step3Title: 'Приготовление',
      step3Desc:
        'Готовим блюда в день мероприятия на собственной сертифицированной кухне.',
      step4Title: 'Монтаж и сервис',
      step4Desc:
        'Приезжаем за 2 часа, сервируем столы, обслуживаем гостей и оставляем идеальный порядок.',
    },
    testimonials: {
      eyebrow: 'Доверие клиентов',
      title: 'Репутация, подтверждённая событиями',
    },
    contactsSection: {
      eyebrow: 'Контактная информация',
      title: 'Свяжитесь с банкетным консьержем в Кызылорде',
      subtitle:
        'Работаем ежедневно по всей Кызылорде и области. Ответим на звонок или подготовим индивидуальный расчёт за 15 минут.',
      addressLabel: 'Адрес в Кызылорде',
      addressValue: 'Казахстан, Кызылорда, ул. Мухамедгали Сужикова, 11А',
      phoneLabel: 'Телефон / Отдел заказов',
      phoneValue: '+7 (702) 623-44-98',
      whatsappLabel: 'WhatsApp / Координация',
      whatsappValue: '+7 (702) 623-44-98',
      emailLabel: 'Электронная почта',
      emailValue: 'too_raim@mail.ru',
      hoursLabel: 'Режим работы',
      hoursValue: 'Ежедневно: 10:00 – 19:00',
      allContactsCta: 'Страница контактов',
      formTitle: 'Быстрая заявка на консультацию',
      namePlaceholder: 'Ваше имя',
      phonePlaceholder: '+7 (7__) ___-__-__',
      messagePlaceholder: 'Формат, дата и примерное количество гостей...',
      submitCta: 'Отправить заявку',
      submittingCta: 'Отправка...',
      successMessage: 'Заявка принята! Наш менеджер свяжется с вами в течение 15 минут.',
      errorMessage: 'Пожалуйста, укажите имя и номер телефона.',
    },
    ctaBanner: {
      eyebrow: 'Индивидуальный расчёт',
      title: 'Готовы обсудить ваше мероприятие?',
      subtitle:
        'Оформите онлайн-заявку и выберите блюда заранее — наш банкет-менеджер закрепит дату и подготовит детальную смету.',
      buttonPrimary: 'Заказать мероприятие',
      buttonSecondary: 'Связаться с нами',
    },
    footer: {
      tagline:
        'Премиальный выездной кейтеринг в Кызылорде. Искусство дастархана, эстетика подачи и безупречный сервис.',
      navigationTitle: 'Компания',
      servicesTitle: 'Услуги',
      contactsTitle: 'Контакты в Кызылорде',
      address: 'Казахстан, Кызылорда, ул. Мухамедгали Сужикова, 11А',
      hours: 'Ежедневно: 10:00 – 19:00',
      rights: '© 2026 QYZ JIBEK · ЖШС «РАИМ». Все права защищены.',
    },
    buffetsPage: {
      eyebrow: 'Выездной фуршет • Кызылорда',
      titleMain: 'Искусство фуршетного',
      titleAccent: 'приёма QYZ JIBEK',
      description:
        'Безупречные фуршетные линии для презентаций, выставок, деловых форумов и welcome-зон. Авторские канапе, холодные закуски, десерты, напитки, фруктовые композиции, дизайнерский декор и протокольные официанты.',
      primaryCta: 'Заказать фуршет',
      secondaryCta: 'Собрать смету онлайн',
      tablesEyebrow: 'Фотографии фуршетных столов',
      tablesTitle: 'Эстетика подачи на реальных событиях',
      tablesSubtitle:
        'Натуральный кремовый текстиль, многоуровневый мрамор, золотой декор и безупречная геометрия каждого стола.',
      servicesEyebrow: 'Услуги и позиции фуршета',
      servicesTitle: 'Все составляющие идеального фуршета',
      servicesSubtitle:
        'Каждое направление можно заказать отдельно или объединить в единый фуршетный сценарий. Актуальные цены синхронизируются с административной панелью.',
      filterAll: 'Все направления (7)',
      subcategories: {
        canapes: 'Канапе',
        cold_appetizers: 'Холодные закуски',
        desserts: 'Десерты',
        drinks: 'Напитки',
        fruit_compositions: 'Фруктовые композиции',
        buffet_decor: 'Оформление зоны',
        waiter_service: 'Официанты',
      },
      orderBuffetBtn: 'Заказать фуршет',
      editInAdminHint: 'Цены управляются в админ-панели',
      calculatorEyebrow: 'Интерактивный конструктор',
      calculatorTitle: 'Рассчитайте стоимость фуршета за 10 секунд',
      calculatorSubtitle:
        'Укажите количество гостей и отметьте нужные позиции — система сформирует смету и перенесёт выбранные услуги в форму заказа.',
      guestsInputLabel: 'Количество гостей',
      selectedComponentsLabel: 'Выберите составляющие фуршета',
      estimatedTotalLabel: 'Ориентировочная стоимость',
      orderWithEstimateBtn: 'Заказать фуршет с этим составом',
    },
    orderPage: {
      eyebrow: 'Пошаговый конструктор заказа',
      title: 'Бронирование кейтеринга QYZ JIBEK',
      subtitle:
        'Пройдите 6 простых шагов, чтобы собрать идеальное меню и сервис для вашего мероприятия в Кызылорде.',
      stepOf: 'Шаг',
      prevStepBtn: 'Назад',
      nextStepBtn: 'Далее',
      editStepBtn: 'Изменить',
      steps: {
        step1: 'Услуга',
        step2: 'Дата и гости',
        step3: 'Блюда и напитки',
        step4: 'Доп. услуги',
        step5: 'Контакты',
        step6: 'Сводка',
      },
      step1Title: 'Шаг 1. Выберите формат мероприятия',
      step1Desc: 'Определите основной формат приёма — при необходимости вы сможете вернуться и изменить выбор.',
      step2Title: 'Шаг 2. Дата, время, площадка и количество гостей',
      step2Desc: 'Укажите параметры проведения события в Кызылорде или области.',
      step3Title: 'Шаг 3. Выбор блюд и напитков',
      step3Desc: 'Добавьте нужные позиции и настройте количество порций.',
      step3FilterAll: 'Все блюда и напитки',
      step3FilterFood: 'Закуски, горячее и десерты',
      step3FilterDrinks: 'Напитки',
      step4Title: 'Шаг 4. Выбор дополнительных услуг',
      step4Desc: 'Отметьте оформление фуршетной зоны, обслуживание официантами, фруктовые композиции и другие опции.',
      step5Title: 'Шаг 5. Контактные данные и комментарий',
      step5Desc: 'Оставьте телефон для подтверждения даты банкетным менеджером.',
      step6Title: 'Шаг 6. Итоговая сводка заказа',
      step6Desc: 'Проверьте все параметры перед отправкой заявки в базу данных.',
      eventTypeLabel: 'Тип мероприятия',
      eventTypes: {
        buffet: 'Фуршет',
        coffee_break: 'Кофе-брейк',
        celebration: 'Праздничное мероприятие',
        corporate: 'Корпоративный приём',
      },
      eventDescriptions: {
        buffet: 'Канапе, тарталетки, холодные закуски и эстетичная фуршетная линия для приёмов и презентаций.',
        coffee_break: 'Спешелти-кофе, элитный чай, тёплая выпечка и десерты для форумов и деловых встреч.',
        celebration: 'Полноценные банкеты, Қыз ұзату, юбилеи и гала-ужины с национальными и европейскими блюдами.',
      },
      customerNameLabel: 'Ваше имя *',
      customerPhoneLabel: 'Телефон / WhatsApp *',
      customerEmailLabel: 'Email (необязательно)',
      eventDateLabel: 'Дата мероприятия *',
      eventTimeLabel: 'Время начала *',
      guestsCountLabel: 'Количество гостей *',
      venueAddressLabel: 'Место проведения (адрес в Кызылорде) *',
      venuePlaceholder: 'Например: Левый берег, БЦ или ресторан...',
      notesLabel: 'Комментарий клиента',
      notesPlaceholder: 'Укажите особые пожелания, цветовую гамму или требования по халяль-протоколу...',
      summaryTitle: 'Итоговая сводка заказа',
      summaryEventBlock: 'Формат и параметры события',
      summaryDishesBlock: 'Выбранные блюда и напитки',
      summaryExtrasBlock: 'Дополнительные услуги',
      summaryClientBlock: 'Контактная информация',
      noDishesSelected: 'Отдельные блюда не выбраны (подберёт шеф-повар под бюджет)',
      noExtrasSelected: 'Дополнительные услуги не выбраны',
      estimatedLabel: 'Предварительная сумма',
      submitBtn: 'Подтвердить и отправить заявку',
      submittingBtn: 'Сохранение в Supabase...',
      successTitle: 'Заявка подтверждена базой данных!',
      successBody:
        'Ваш заказ сохранён в системе QYZ JIBEK. Сохраните номер заявки — наш банкет-менеджер свяжется с вами в течение 15 минут.',
      orderNumberLabel: 'Номер заявки:',
      dbConfirmedBadge: 'Сохранено и подтверждено в Supabase',
      newOrderBtn: 'Создать новый заказ',
      viewInAdminBtn: 'Открыть в админ-панели',
      errors: {
        selectService: 'Пожалуйста, выберите тип услуги для перехода к следующему шагу.',
        fillEventDetails: 'Пожалуйста, заполните обязательные поля: дату, время и место проведения.',
        minGuests: 'Минимальное количество гостей для выездного кейтеринга — 5 человек.',
        fillClientContacts: 'Пожалуйста, укажите ваше имя и контактный телефон.',
        invalidPhone: 'Укажите корректный номер телефона (минимум 10 цифр).',
        supabaseNotConfigured:
          'Заявка не может быть подтверждена: не настроено подключение к Supabase (проверьте VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY в .env).',
        supabaseSaveFailed:
          'Не удалось сохранить заявку в базу данных Supabase. Проверьте соединение или права таблицы catering_orders.',
      },
    },
    adminPage: {
      eyebrow: 'Управление платформой',
      title: 'Административная панель QYZ JIBEK',
      subtitle:
        'Единый центр управления кейтерингом в Кызылорде: заявки, сметы, клиенты, календарь, меню, персонал и финансы.',
      storageSupabase: 'Supabase подключён (RLS активен)',
      storageLocal: 'Supabase не настроен (.env)',
      authTitle: 'Авторизация администратора',
      authSubtitle:
        'Доступ проверяется на сервере PostgreSQL через RPC verify_admin_access() и роль admin в таблице public.users.',
      authEmailLabel: 'Email администратора',
      authPasswordLabel: 'Пароль',
      authLoginBtn: 'Войти в админ-панель',
      authLoggingIn: 'Проверка роли на сервере...',
      authLogoutBtn: 'Выйти',
      authRoleHint:
        'Row Level Security (RLS) блокирует доступ обычным пользователям и анонимным посетителям к заказам, клиентам, оплатам и персоналу.',
      authEnvMissingTitle: 'Требуется подключение Supabase для серверной авторизации',
      authEnvMissingBody:
        'Добавьте VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY в файл .env, примените миграции 0001–0004 и назначьте роль admin пользователю в таблице public.users.',
      sections: {
        overview: 'Главная статистика',
        new_orders: 'Новые заявки',
        orders: 'Все заказы',
        customers: 'Клиенты',
        calendar: 'Календарь мероприятий',
        menu: 'Меню',
        services: 'Услуги',
        prices: 'Цены',
        employees: 'Сотрудники',
        gallery: 'Галерея',
        finance: 'Финансовые отчёты',
        settings: 'Настройки',
      },
      searchPlaceholder: 'Поиск по номеру, имени, телефону, адресу...',
      allStatuses: 'Все статусы',
      allEventTypes: 'Все форматы',
      sortNewest: 'Сначала новые',
      sortEventDate: 'По дате события',
      sortAmountDesc: 'По сумме (убыв.)',
      sortGuestsDesc: 'По гостям (убыв.)',
      savePriceBtn: 'Сохранить',
      savedBadge: 'Сохранено',
      activeLabel: 'Активно',
      hiddenLabel: 'Скрыто',
      noOrders: 'Подходящих заказов не найдено.',
      noPayments: 'Записей об оплатах пока нет.',
      noEmployees: 'Список сотрудников пуст.',
      statusLabel: 'Статус',
      editOrderAndEstimate: 'Редактировать / Смета',
      viewHistory: 'История заказов',
      statuses: {
        new: 'Новая',
        reviewing: 'На рассмотрении',
        negotiation: 'Согласование',
        confirmed: 'Подтверждена',
        completed: 'Выполнена',
        cancelled: 'Отменена',
      },
      paymentStatuses: {
        pending: 'Ожидает',
        paid: 'Оплачено',
        refunded: 'Возврат',
        failed: 'Ошибка',
      },
      viewBuffetsLink: 'Открыть сайт',
    },
    stageStub: {
      badge: 'Раздел запланирован',
      titlePrefix: 'Раздел в разработке:',
      description:
        'Навигация и маршрут готовы. Мы наполняем разделы последовательно по мере приёмки каждого этапа.',
      backHome: 'Вернуться на главную',
    },
  },
  kk: {
    brand: {
      name: 'QYZ JIBEK',
      subtitle: 'Catering & Meiramхана · estd 1995',
      city: 'Қызылорда, Қазақстан',
    },
    nav: {
      home: 'Басты бет',
      buffets: 'Фуршеттер',
      smartBuffet: 'Фуршет таңдау',
      coffeeBreaks: 'Кофе-брейктер',
      celebrations: 'Мерекелік шаралар',
      menu: 'Мәзір',
      gallery: 'Галерея',
      order: 'Тапсырыс беру',
      about: 'Біз туралы',
      contacts: 'Байланыс',
      admin: 'Әкімші',
      servicesLabel: 'Бағыттар',
    },
    common: {
      orderCta: 'Тапсырыс беру',
      exploreMenu: 'Мәзір каталогы',
      learnMore: 'Толығырақ',
      fromPrice: 'бастап',
      perPerson: 'бір адамға',
      halalBadge: '100% Халал',
      grams: 'г',
      minOrder: 'Мин. тапсырыс:',
      pcs: 'дана',
      kzt: '₸',
      requestQuote: 'Мәзірді есептеу',
      callUs: '+7 (702) 623-44-98',
      kyzylorda: 'Қызылорда',
      guestsLabel: 'қонақ',
      minLabel: 'мин.',
    },
    hero: {
      eyebrow: 'Қызылордадағы премиум кейтеринг',
      titleMain: 'Іс-шараларды ұйымдастыру',
      titleAccent: 'және кейтеринг',
      description:
        'Қызылордадағы luxury деңгейдегі көшпелі мейрамхана қызметі. Қазақтың қонақжайлылық дәстүрін, жоғары асхана эстетикасын және мінсіз сервисті ұштастырамыз.',
      primaryCta: 'Іс-шараға тапсырыс беру',
      secondaryCta: 'Мәзірді көру',
      badgeExperience: 'Фарфор, хрусталь және алтын дастарқан',
      badgeHalal: 'Сертификатталған Халал асхана',
    },
    stats: {
      eventsCount: '480+',
      eventsLabel: 'Қызылорда мен облыста өткізілген мінсіз шара',
      yearsCount: '9 жыл',
      yearsLabel: 'Премиум көшпелі сервис тәжірибесі',
      guestsCount: '52 000+',
      guestsLabel: 'Қонақ тағамдарымыздың дәмі мен ұсынылуын бағалады',
      halalValue: '100%',
      halalLabel: 'Халал сапа бақылауы және фермерлік өнімдер',
    },
    advantages: {
      eyebrow: 'Біздің артықшылықтарымыз',
      title: 'Қызылордадағы мәртебелі шаралар неге QYZ JIBEK-ке сеніп тапсырылады',
      body: 'Біз Сол жағалаудағы іскерлік келіссөздерден бастап 300 адамдық тойлар мен гала-кештерге дейін жоғары мәртебе атмосферасын құрамыз.',
      items: [
        {
          title: 'Көпжылдық тәжірибе',
          text: '1995 жылдан бастап мейрамханалық қызмет пен кейтеринг саласында жұмыс істейміз.',
        },
        {
          title: 'Жеке көзқарас',
          text: 'Форматты, мәзір құрамын және ұсынуды іс-шараңызға сай келісеміз.',
        },
        {
          title: 'Әртүрлі мәзір',
          text: 'Ұлттық тағамдар, еуропалық асүй және дайын фуршет сеттері.',
        },
        {
          title: 'Кәсіби қызмет көрсету',
          text: 'Дастарқан жаю мен қонақтарға қызмет көрсетуді ұйымдастыруға көмектесеміз.',
        },
        {
          title: 'Сапаны бақылау',
          text: 'Өнімдерге, дайындау технологиясына және тағам қауіпсіздігіне ерекше назар аударамыз.',
        },
        {
          title: 'Әртүрлі форматтағы шаралар',
          text: 'Кофе-брейктер, корпоративтік түскі астар, тойлар мен банкеттер.',
        },
      ],
    },
    formats: {
      eyebrow: 'Үш негізгі бағыт',
      title: 'Кез келген салтанатқа арналған форматтар',
      subtitle:
        'Іскерлік келіссөздер, мәртебелі қабылдаулар және отбасылық мерекелерге арналған гастрономиялық сценарийлер.',
      buffetTitle: 'Фуршеттер',
      buffetDesc:
        'Тұсаукесерлер, көрмелер және welcome-аймақтарға арналған талғампаз канапелер, авторлық тарталеткалар мен гастро-станциялар.',
      buffetPrice: '8 500 ₸ / адам бастап',
      coffeeTitle: 'Кофе-брейктер',
      coffeeDesc:
        'Форумдар мен конференцияларға арналған спешелти-кофе, сұрыпты шайлар, жаңа піскен француз тоқаштары мен десерттер.',
      coffeePrice: '4 500 ₸ / адам бастап',
      celebrationTitle: 'Мерекелік шаралар',
      celebrationDesc:
        'Толық банкет жиһазымен, ұлттық және еуропалық тағамдардың шеф-ұсынысымен банкеттер, Қыз ұзату, мерейтойлар.',
      celebrationPrice: '16 000 ₸ / адам бастап',
      quickOrder: 'Тапсырыс',
    },
    popularServices: {
      eyebrow: 'Танымал қызметтер',
      title: 'Сіздің іс-шараңызға арналған дайын шешімдер',
      subtitle:
        'Бір қонаққа арналған ашық бағасы бар дайын пакетті таңдаңыз немесе мәзірді мерекеңізге бейімдеңіз.',
      orderServiceCta: 'Таңдау және тапсырыс беру',
      detailsCta: 'Толығырақ',
      viewAllMenuCta: 'Барлық мәзірді көру',
    },
    signatureMenu: {
      eyebrow: 'Авторлық топтама',
      title: 'Таңдаулы мәзір позициялары',
      subtitle:
        'Еуропалық классика мен бекзат қазақ асханасының заманауи үлгідегі үйлесімі.',
      viewFullCatalog: 'Толық мәзір каталогын ашу',
      categories: {
        all: 'Барлық таңдаулылар',
        buffet: 'Фуршет',
        coffee_break: 'Кофе-брейк',
        celebration: 'Банкет',
        national: 'Ұлттық тағамдар',
        desserts: 'Десерттер',
      },
    },
    gallerySection: {
      eyebrow: 'Фотосуреттер галереясы',
      title: 'Қызылордадағы іс-шараларымыздың атмосферасы',
      subtitle:
        'Шынайы көшпелі банкеттер, іскерлік форумдар және сәнді фуршеттер — үлкейтіп көру үшін кез келген суретті басыңыз.',
      viewAll: 'Толық галереяны ашу',
      guestsSuffix: 'қонақ',
    },
    process: {
      eyebrow: 'Жұмыс алгоритмі',
      title: 'Мінсіз шараға төрт қадам',
      step1Title: 'Өтінім және бриф',
      step1Desc:
        'Қызылордадағы форматты, күнді, орынды, бюджетті және ас мәзіріне тілектерді нақтылаймыз.',
      step2Title: 'Жеке мәзір',
      step2Desc:
        '30 минут ішінде смета, тағамдар тізімі мен дастарқан безендіру концепциясын дайындаймыз.',
      step3Title: 'Дайындау',
      step3Desc:
        'Тағамдарды іс-шара күні өзіміздің сертификатталған асханамызда балғын күйінде әзірлейміз.',
      step4Title: 'Жабдықтау және сервис',
      step4Desc:
        '2 сағат бұрын келіп, дастарқан жаямыз, қонақтарға қызмет көрсетіп, мінсіз тазалық қалдырамыз.',
    },
    testimonials: {
      eyebrow: 'Клиенттер сенімі',
      title: 'Іс-шаралармен дәлелденген бедел',
    },
    contactsSection: {
      eyebrow: 'Байланыс ақпараты',
      title: 'Қызылордадағы банкет-консьержбен хабарласыңыз',
      subtitle:
        'Қызылорда қаласы мен облыс бойынша күн сайын қызмет көрсетеміз. Қоңырауға жауап беріп, 15 минутта смета есептеп береміз.',
      addressLabel: 'Қызылордадағы мекенжай',
      addressValue: 'Қазақстан, Қызылорда, Мұхамедғали Сужиков көшесі, 11А',
      phoneLabel: 'Тапсырыс бөлімі / Телефон',
      phoneValue: '+7 (702) 623-44-98',
      whatsappLabel: 'WhatsApp / Үйлестіру',
      whatsappValue: '+7 (702) 623-44-98',
      emailLabel: 'Электрондық пошта',
      emailValue: 'too_raim@mail.ru',
      hoursLabel: 'Жұмыс уақыты',
      hoursValue: 'Күн сайын: 10:00 – 19:00',
      allContactsCta: 'Байланыс беті',
      formTitle: 'Кеңес алуға жылдам өтінім',
      namePlaceholder: 'Аты-жөніңіз',
      phonePlaceholder: '+7 (7__) ___-__-__',
      messagePlaceholder: 'Іс-шара форматы, күні және қонақтар саны...',
      submitCta: 'Өтінім жіберу',
      submittingCta: 'Жіберілуде...',
      successMessage: 'Өтініміңіз қабылданды! Менеджеріміз 15 минут ішінде хабарласады.',
      errorMessage: 'Өтінеміз, атыңызды және телефон нөміріңізді енгізіңіз.',
    },
    ctaBanner: {
      eyebrow: 'Жеке есептеу',
      title: 'Іс-шараңызды талқылауға дайынсыз ба?',
      subtitle:
        'Онлайн-өтінім қалдырып, тағамдарды алдын ала таңдаңыз — банкет-менеджеріміз күнді бекітіп, толық смета дайындайды.',
      buttonPrimary: 'Іс-шараға тапсырыс беру',
      buttonSecondary: 'Бізбен байланысу',
    },
    footer: {
      tagline:
        'Қызылордадағы премиум көшпелі кейтеринг. Дастарқан өнері, ұсыну эстетикасы және мінсіз қызмет.',
      navigationTitle: 'Компания',
      servicesTitle: 'Қызметтер',
      contactsTitle: 'Қызылордадағы байланыс',
      address: 'Қазақстан, Қызылорда, Мұхамедғали Сужиков көшесі, 11А',
      hours: 'Күн сайын: 10:00 – 19:00',
      rights: '© 2026 QYZ JIBEK · ЖШС «РАИМ». Барлық құқықтар қорғалған.',
    },
    buffetsPage: {
      eyebrow: 'Көшпелі фуршет • Қызылорда',
      titleMain: 'Фуршеттік қабылдау',
      titleAccent: 'өнері QYZ JIBEK',
      description:
        'Тұсаукесерлер, көрмелер, іскерлік форумдар және welcome-аймақтарға арналған мінсіз фуршет желілері. Авторлық канапе, суық тіскебасарлар, десерттер, сусындар, жеміс композициялары, безендіру және кәсіби даяшылар.',
      primaryCta: 'Фуршетке тапсырыс беру',
      secondaryCta: 'Сметаны онлайн есептеу',
      tablesEyebrow: 'Фуршет үстелдерінің фотосуреттері',
      tablesTitle: 'Шынайы іс-шаралардағы дастарқан эстетикасы',
      tablesSubtitle:
        'Табиғи кремі тоқыма, көп деңгейлі мәрмәр, алтын декор және әрбір үстелдің мінсіз үйлесімі.',
      servicesEyebrow: 'Фуршет қызметтері мен позициялары',
      servicesTitle: 'Мінсіз фуршеттің барлық құрамдас бөліктері',
      servicesSubtitle:
        'Әрбір бағытты жеке немесе бірыңғай фуршет сценарийі ретінде тапсырыс беруге болады. Бағалар әкімші панелі арқылы басқарылады.',
      filterAll: 'Барлық бағыттар (7)',
      subcategories: {
        canapes: 'Канапе',
        cold_appetizers: 'Суық тіскебасарлар',
        desserts: 'Десерттер',
        drinks: 'Сусындар',
        fruit_compositions: 'Жеміс композициялары',
        buffet_decor: 'Аймақты безендіру',
        waiter_service: 'Даяшылар қызметі',
      },
      orderBuffetBtn: 'Фуршетке тапсырыс беру',
      editInAdminHint: 'Бағалар әкімші панелінде өңделеді',
      calculatorEyebrow: 'Интерактивті конструктор',
      calculatorTitle: 'Фуршет құнын 10 секундта есептеңіз',
      calculatorSubtitle:
        'Қонақтар санын көрсетіп, қажетті бағыттарды белгілеңіз — жүйе сметаны есептеп, тапсырыс бетіне өткізеді.',
      guestsInputLabel: 'Қонақтар саны',
      selectedComponentsLabel: 'Фуршет құрамын таңдаңыз',
      estimatedTotalLabel: 'Шамамен жалпы құны',
      orderWithEstimateBtn: 'Осы құраммен фуршетке тапсырыс беру',
    },
    orderPage: {
      eyebrow: 'Қадамдық тапсырыс конструкторы',
      title: 'QYZ JIBEK кейтерингін брондау',
      subtitle:
        'Қызылордадағы іс-шараңызға мінсіз мәзір мен қызметті жинау үшін 6 қарапайым қадамнан өтіңіз.',
      stepOf: 'Қадам',
      prevStepBtn: 'Артқа',
      nextStepBtn: 'Келесі',
      editStepBtn: 'Өзгерту',
      steps: {
        step1: 'Қызмет',
        step2: 'Күні мен қонақтар',
        step3: 'Тағамдар мен сусындар',
        step4: 'Қосымша қызметтер',
        step5: 'Байланыс',
        step6: 'Қорытынды',
      },
      step1Title: '1-қадам. Іс-шара форматын таңдаңыз',
      step1Desc: 'Қабылдаудың негізгі түрін белгілеңіз — қажет болса, артқа қайтып өзгерте аласыз.',
      step2Title: '2-қадам. Күні, уақыты, өткізу орны және қонақтар саны',
      step2Desc: 'Қызылорда қаласы немесе облысындағы іс-шара параметрлерін көрсетіңіз.',
      step3Title: '3-қадам. Тағамдар мен сусындарды таңдау',
      step3Desc: 'Қажетті позицияларды қосып, үлес санын реттеңіз.',
      step3FilterAll: 'Барлық тағамдар мен сусындар',
      step3FilterFood: 'Тіскебасарлар, ыстық тағам және десерт',
      step3FilterDrinks: 'Сусындар',
      step4Title: '4-қадам. Қосымша қызметтерді таңдау',
      step4Desc: 'Аймақты безендіру, даяшылар қызметі, жеміс композициялары және басқа опцияларды таңдаңыз.',
      step5Title: '5-қадам. Байланыс деректері және пікір',
      step5Desc: 'Күнді бекіту үшін байланыс телефоныңызды қалдырыңыз.',
      step6Title: '6-қадам. Тапсырыстың қорытынды мәліметі',
      step6Desc: 'Өтінімді дерекқорға жібермес бұрын барлық деректерді тексеріңіз.',
      eventTypeLabel: 'Іс-шара түрі',
      eventTypes: {
        buffet: 'Фуршет',
        coffee_break: 'Кофе-брейк',
        celebration: 'Мерекелік іс-шара',
        corporate: 'Корпоративтік қабылдау',
      },
      eventDescriptions: {
        buffet: 'Канапе, тарталеткалар, суық тіскебасарлар және сәнді фуршет желісі.',
        coffee_break: 'Спешелти-кофе, сұрыпты шай, жаңа тоқаштар және бизнес-кездесу десерттері.',
        celebration: 'Толық банкеттер, Қыз ұзату, мерейтойлар және гала-кешкі астар.',
      },
      customerNameLabel: 'Аты-жөніңіз *',
      customerPhoneLabel: 'Телефон / WhatsApp *',
      customerEmailLabel: 'Email (міндетті емес)',
      eventDateLabel: 'Іс-шара күні *',
      eventTimeLabel: 'Басталу уақыты *',
      guestsCountLabel: 'Қонақтар саны *',
      venueAddressLabel: 'Өткізу орны (Қызылордадағы мекенжай) *',
      venuePlaceholder: 'Мысалы: Сол жағалау, БО немесе мейрамхана...',
      notesLabel: 'Клиент пікірі',
      notesPlaceholder: 'Ерекше тілектер, түстер палитрасы немесе халал талаптарын жазыңыз...',
      summaryTitle: 'Тапсырыстың қорытынды мәліметі',
      summaryEventBlock: 'Іс-шара форматы мен параметрлері',
      summaryDishesBlock: 'Таңдалған тағамдар мен сусындар',
      summaryExtrasBlock: 'Қосымша қызметтер',
      summaryClientBlock: 'Байланыс ақпараты',
      noDishesSelected: 'Жеке тағамдар таңдалмады (шеф-аспаз бюджетке сай іріктейді)',
      noExtrasSelected: 'Қосымша қызметтер таңдалмады',
      estimatedLabel: 'Шамамен жиыны',
      submitBtn: 'Растау және өтінім жіберу',
      submittingBtn: 'Supabase-қа сақталуда...',
      successTitle: 'Өтінім дерекқормен расталды!',
      successBody:
        'Тапсырысыңыз QYZ JIBEK жүйесіне сақталды. Өтінім нөмірін сақтап қойыңыз — банкет-менеджеріміз 15 минут ішінде хабарласады.',
      orderNumberLabel: 'Өтінім нөмірі:',
      dbConfirmedBadge: 'Supabase жүйесінде сақталды және расталды',
      newOrderBtn: 'Жаңа тапсырыс жасау',
      viewInAdminBtn: 'Әкімші панелінде көру',
      errors: {
        selectService: 'Келесі қадамға өту үшін қызмет түрін таңдаңыз.',
        fillEventDetails: 'Міндетті өрістерді толтырыңыз: күні, уақыты және өткізу орны.',
        minGuests: 'Көшпелі кейтеринг үшін ең аз қонақ саны — 5 адам.',
        fillClientContacts: 'Аты-жөніңізді және байланыс телефоныңызды енгізіңіз.',
        invalidPhone: 'Дұрыс телефон нөмірін енгізіңіз (кемінде 10 сан).',
        supabaseNotConfigured:
          'Өтінім расталмады: Supabase қосылымы бапталмаған (.env файлында VITE_SUPABASE_URL және VITE_SUPABASE_ANON_KEY тексеріңіз).',
        supabaseSaveFailed:
          'Өтінімді Supabase дерекқорына сақтау мүмкін болмады. Қосылымды немесе catering_orders кестесінің құқықтарын тексеріңіз.',
      },
    },
    adminPage: {
      eyebrow: 'Платформаны басқару',
      title: 'QYZ JIBEK әкімші панелі',
      subtitle:
        'Қызылордадағы кейтерингті басқару орталығы: өтінімдер, сметалар, клиенттер, күнтізбе, мәзір, қызметкерлер және қаржы.',
      storageSupabase: 'Supabase қосылған (RLS белсенді)',
      storageLocal: 'Supabase бапталмаған (.env)',
      authTitle: 'Әкімші авторизациясы',
      authSubtitle:
        'Қолжетімділік PostgreSQL серверінде verify_admin_access() RPC және public.users кестесіндегі admin рөлі арқылы тексеріледі.',
      authEmailLabel: 'Әкімші email',
      authPasswordLabel: 'Құпия сөз',
      authLoginBtn: 'Әкімші панеліне кіру',
      authLoggingIn: 'Серверде рөл тексерілуде...',
      authLogoutBtn: 'Шығу',
      authRoleHint:
        'Row Level Security (RLS) қарапайым қолданушыларға тапсырыстарды, клиенттерді, төлемдерді және қызметкерлерді көруге тыйым салады.',
      authEnvMissingTitle: 'Серверлік авторизация үшін Supabase қосылуы қажет',
      authEnvMissingBody:
        '.env файлына VITE_SUPABASE_URL және VITE_SUPABASE_ANON_KEY қосып, 0001–0004 миграцияларын орындаңыз және public.users кестесінде admin рөлін беріңіз.',
      sections: {
        overview: 'Басты статистика',
        new_orders: 'Жаңа өтінімдер',
        orders: 'Барлық тапсырыстар',
        customers: 'Клиенттер',
        calendar: 'Шаралар күнтізбесі',
        menu: 'Мәзір',
        services: 'Қызметтер',
        prices: 'Бағалар',
        employees: 'Қызметкерлер',
        gallery: 'Галерея',
        finance: 'Қаржылық есептер',
        settings: 'Баптаулар',
      },
      searchPlaceholder: 'Нөмір, аты, телефон, мекенжай бойынша іздеу...',
      allStatuses: 'Барлық мәртебелер',
      allEventTypes: 'Барлық форматтар',
      sortNewest: 'Алдымен жаңалары',
      sortEventDate: 'Шара күні бойынша',
      sortAmountDesc: 'Сомасы бойынша',
      sortGuestsDesc: 'Қонақ саны бойынша',
      savePriceBtn: 'Сақтау',
      savedBadge: 'Сақталды',
      activeLabel: 'Белсенді',
      hiddenLabel: 'Жасырын',
      noOrders: 'Сәйкес тапсырыстар табылмады.',
      noPayments: 'Төлем жазбалары әзірге жоқ.',
      noEmployees: 'Қызметкерлер тізімі бос.',
      statusLabel: 'Мәртебесі',
      editOrderAndEstimate: 'Өңдеу / Смета',
      viewHistory: 'Тапсырыс тарихы',
      statuses: {
        new: 'Жаңа',
        reviewing: 'Қаралуда',
        negotiation: 'Келісу',
        confirmed: 'Расталды',
        completed: 'Орындалды',
        cancelled: 'Бас тартылды',
      },
      paymentStatuses: {
        pending: 'Күтілуде',
        paid: 'Төленді',
        refunded: 'Қайтарылды',
        failed: 'Қате',
      },
      viewBuffetsLink: 'Сайтты ашу',
    },
    stageStub: {
      badge: 'Бөлім жоспарланған',
      titlePrefix: 'Әзірленудегі бөлім:',
      description:
        'Навигация мен маршрут дайын. Әр кезең тексерілген сайын бөлімдер толықтырылады.',
      backHome: 'Басты бетке оралу',
    },
  },
};
