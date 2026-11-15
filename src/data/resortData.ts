export const RESORT_LINKS = {
  bookMeNow: 'https://go.bookmenow.pro/t/levitacia',
  instagram: 'https://www.instagram.com/levitacia.ua/',
  googleMaps: 'https://www.google.com/maps/search/?api=1&query=48.325167,24.475833',
} as const;

export const RESORT_META = {
  brand: 'levĭtaciΔ',
  locationShort: 'Яблуниця · Карпати',
  altitude: '1 100 м н.р.м.',
  bukovelDrive: '7–15 хв до Буковеля',
  coordinatesDms: `48°19'30.6"N 24°28'33.0"E`,
} as const;

export interface StayItem {
  id: 'levitacia' | 'philosophy' | 'bubbles';
  number: string;
  name: string;
  subtitle: string;
  description: string;
  guests: string;
  priceFrom: string;
  newYearPrice: string;
  bracketMeta: string;
  tags: string[];
  image: string;
  bookingUrl: string;
}

export const STAYS_DATA: StayItem[] = [
  {
    id: 'levitacia',
    number: '01',
    name: 'LEVITACIA',
    subtitle: 'Флагманський будинок на опорах',
    description:
      'Легендарний трикутний будинок у повітрі на сталевих опорах. Панорамна тераса над смереками, усамітнення та доступ до приватної SPA-зони.',
    guests: '1–4 гості',
    priceFrom: 'від 10 900 ₴ / ніч',
    newYearPrice: 'Новий рік: 30 000 ₴',
    bracketMeta: '[ 1–4 ГОСТІ · PETS FRIENDLY · ВІД 10 900 ₴/НІЧ ]',
    tags: ['1–4 гості', 'Pets friendly', 'Панорамна тераса', 'SPA поруч'],
    image: '/media/stays/levitacia.webp',
    bookingUrl: RESORT_LINKS.bookMeNow,
  },
  {
    id: 'philosophy',
    number: '02',
    name: 'ФІЛОСОФІЯ ГІР',
    subtitle: 'Дерев’яний дім із карпатським чаном',
    description:
      'Тепла гонтова архітектура з авторським арт-розписом на фасаді, панорамними вікнами на хребти та власним підвісним чаном просто неба.',
    guests: '1–4 гості',
    priceFrom: 'від 4 000 ₴ / ніч',
    newYearPrice: 'Новий рік: 15 000 ₴',
    bracketMeta: '[ 1–4 ГОСТІ · З ДІТЬМИ · ЧАН · ВІД 4 000 ₴/НІЧ ]',
    tags: ['1–4 гості', 'Можна з немовлятами', 'Pets friendly', 'Карпатський чан'],
    image: '/media/stays/philosophy.webp',
    bookingUrl: RESORT_LINKS.bookMeNow,
  },
  {
    id: 'bubbles',
    number: '03',
    name: 'PREMIUM BUBBLES',
    subtitle: 'Скляні куполи з чаном на терасі',
    description:
      'Панорамні геодезичні куполи на схилі Яблуниці з безперервним видом на Говерлу та Петрос і власним сталевим чаном на терасі.',
    guests: '1–4 гості',
    priceFrom: 'від 4 500 ₴ / ніч',
    newYearPrice: 'Новий рік: 17 500 ₴',
    bracketMeta: '[ 1–4 ГОСТІ · ВЛАСНИЙ ЧАН · ВІД 4 500 ₴/НІЧ ]',
    tags: ['1–4 гості', 'Можна з дітьми', 'Pets friendly', 'Чан на терасі'],
    image: '/media/stays/bubbles.webp',
    bookingUrl: RESORT_LINKS.bookMeNow,
  },
];

export interface AtmosphereCard {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  meta: string;
  image: string;
}

export const ATMOSPHERE_ITEMS: AtmosphereCard[] = [
  {
    id: 'spa-chan',
    eyebrow: 'SPA & РЕЛАКС',
    title: 'Гарячий чан і сауна з краєвидом на гори',
    description:
      'Окрема SPA-зона посеред смерек: гарячий карпатський чан, панорамна сауна з теплим підсвічуванням та холодна купіль. Розігріваємо завчасно під ваше бронювання.',
    meta: 'SPA zone · 3 900 ₴ (сауна + чан + купіль)',
    image: '/media/atmosphere/chan.webp',
  },
  {
    id: 'panoramic-sauna',
    eyebrow: 'ВЕЧІРНЯ ТИША',
    title: 'Панорамна сауна лише для вас',
    description:
      'Суцільне вікно у нічний ліс, аромат карпатської деревини та м’яке архітектурне світло — без сусідів і зайвого шуму.',
    meta: 'Повна приватність · Дрова включено',
    image: '/media/atmosphere/sauna.webp',
  },
  {
    id: 'interior-view',
    eyebrow: 'ВИСОТА 1 100 М',
    title: 'Ранок, де гори за крок від ліжка',
    description:
      'Трикутне панорамне вікно під самим дахом Levitacia, обладнана кухня та BBQ-зона на терасі. Комфортно з дітьми та домашніми улюбленцями.',
    meta: 'Pets friendly · Кухня & BBQ · Буковель 7–15 хв',
    image: '/media/atmosphere/interior.webp',
  },
  {
    id: 'hanging-chan',
    eyebrow: 'АВТЕНТИКА',
    title: 'Чан на ланцюгах біля Філософії Гір',
    description:
      'Традиційне карпатське паріння на відкритому повітрі з видом на полонини Яблуниці.',
    meta: 'Свіже гірське повітря · Цілий рік',
    image: '/media/atmosphere/chan-wood.webp',
  },
];
