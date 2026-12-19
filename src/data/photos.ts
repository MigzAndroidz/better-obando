import type { Bi } from '../lib/bilingual';

export type PhotoLicense = 'CC BY-SA 3.0' | 'CC BY-SA 4.0';

export interface Photo {
  id: string;
  src: string;
  srcSmall: string;
  width: number;
  height: number;
  alt: Bi;
  artist: string;
  license: PhotoLicense;
  page: string;
}

export const LICENSE_URLS: Record<PhotoLicense, string> = {
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
};

type Entry = Omit<Photo, 'id' | 'src' | 'srcSmall'>;

const COMMONS = 'https://commons.wikimedia.org/wiki/File:';

const entries = {
  'obando-church-facade': {
    width: 1200,
    height: 900,
    alt: {
      en: 'Facade of Obando Church, the San Pascual Baylon Parish and National Shrine of Our Lady of Salambao',
      fil: 'Harapan ng Simbahan ng Obando, ang Parokya ni San Pascual Baylon at Pambansang Dambana ng Mahal na Birhen ng Salambao',
    },
    artist: 'Salvador Divirene Cuerdo',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Obando_church.jpg`,
  },
  'obando-church-2023': {
    width: 1200,
    height: 904,
    alt: {
      en: 'Obando Church and its bell tower in March 2023',
      fil: 'Ang Simbahan ng Obando at ang kampanaryo nito noong Marso 2023',
    },
    artist: 'Ralff Nestor Nacor',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Obando_Church,_March_2023.jpg`,
  },
  'obando-church-interior': {
    width: 1200,
    height: 900,
    alt: {
      en: 'Nave and main altar inside Obando Church',
      fil: 'Ang loob at pangunahing altar ng Simbahan ng Obando',
    },
    artist: 'Salvador Divirene Cuerdo',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Inside_Obando_Church.jpg`,
  },
  'obando-church-altar': {
    width: 1200,
    height: 900,
    alt: {
      en: 'The main altar of Obando Church',
      fil: 'Ang pangunahing altar ng Simbahan ng Obando',
    },
    artist: 'Salvador',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Obando_Church_altar.jpg`,
  },
  'fiesta-banners': {
    width: 1200,
    height: 900,
    alt: {
      en: 'Fiesta banners at Obando Church during the Fertility Dance Festival, May 19, 2018',
      fil: 'Mga banderitas sa Simbahan ng Obando sa Sayaw sa Obando, Mayo 19, 2018',
    },
    artist: 'Juliethepearl',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Obando_Church_Fertility_Dance_Festival_May_19_2018.jpg`,
  },
  'fiesta-church-banners': {
    width: 1200,
    height: 800,
    alt: {
      en: 'Festival decorations hung across Obando Church in May 2018',
      fil: 'Mga palamuti ng pista sa Simbahan ng Obando noong Mayo 2018',
    },
    artist: 'Juliethepearl',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Obando_Church_Fertility_Dance_Festival_2018_Decorations.jpg`,
  },
  'fiesta-crowd': {
    width: 1200,
    height: 800,
    alt: {
      en: 'Devotees and visitors gathered for the Obando Fertility Dance Festival',
      fil: 'Mga deboto at bisita sa Sayaw sa Obando',
    },
    artist: 'Juliethepearl',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Attendees_of_Obando_Fertility_Dance_Festival.jpg`,
  },
  'fiesta-churchyard': {
    width: 1200,
    height: 800,
    alt: {
      en: 'The churchyard of Obando Church during the 2018 festival',
      fil: 'Ang patio ng Simbahan ng Obando sa pista noong 2018',
    },
    artist: 'Juliethepearl',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Obando_Church_Fertility_Dance_Festival_2018.jpg`,
  },
  'san-pascual-baylon-procession': {
    width: 1200,
    height: 900,
    alt: {
      en: 'The image of San Pascual Baylon carried in procession in Obando',
      fil: 'Ang imahen ni San Pascual Baylon sa prusisyon sa Obando',
    },
    artist: 'Salvador',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}San_Pascual_Baylon.jpg`,
  },
  'santa-clara-procession': {
    width: 1200,
    height: 900,
    alt: {
      en: 'The image of Santa Clara of Assisi in Obando',
      fil: 'Ang imahen ni Santa Clara ng Asis sa Obando',
    },
    artist: 'Salvador',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Santa_Clara_ng_Assisi.jpg`,
  },
  'our-lady-of-salambao': {
    width: 1200,
    height: 900,
    alt: {
      en: 'The image of Nuestra Señora de Salambao surrounded by sunflowers',
      fil: 'Ang imahen ng Nuestra Señora de Salambao na napapalibutan ng mirasol',
    },
    artist: 'Salvador',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Our_Lady_of_Salambao.jpg`,
  },
  'salambao-altar': {
    width: 1200,
    height: 900,
    alt: {
      en: 'Altar of Our Lady of Salambao at Obando Church',
      fil: 'Altar ng Mahal na Birhen ng Salambao sa Simbahan ng Obando',
    },
    artist: 'Ramon FVelasquez',
    license: 'CC BY-SA 3.0',
    page: `${COMMONS}Salambaojf.JPG`,
  },
  'church-nhi-marker': {
    width: 800,
    height: 1082,
    alt: {
      en: 'National Historical Institute marker for Obando Church, installed in 1984',
      fil: 'Panandang pangkasaysayan ng NHI para sa Simbahan ng Obando, ikinabit noong 1984',
    },
    artist:
      'Photo: Tagaaplaya; perspective correction: Eugene Alvin Villar (seav)',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Simbahan_ng_Obando_NHI_historical_marker.jpg`,
  },
  'town-nhc-marker': {
    width: 800,
    height: 1205,
    alt: {
      en: 'National Historical Commission marker "Ang Bayan ng Obando", installed in 1973',
      fil: 'Panandang pangkasaysayan ng NHC na "Ang Bayan ng Obando", ikinabit noong 1973',
    },
    artist:
      'Photo: Ralff Nestor Nacor; perspective correction: Eugene Alvin Villar (seav)',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Ang_Bayan_ng_Obando_NHC_marker.jpg`,
  },
  'fertility-rites-monument': {
    width: 800,
    height: 1082,
    alt: {
      en: 'The new Obando Fertility Rites and Dance Monument, March 2023',
      fil: 'Ang bagong Bantayog ng Sayaw sa Obando, Marso 2023',
    },
    artist: 'Ralff Nestor Nacor',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Obando_Fertility_Rites_and_Dance_Monument_(New),_March_2023.jpg`,
  },
  'town-hall-marker-sculpture': {
    width: 1200,
    height: 900,
    alt: {
      en: 'Historical marker and fertility rite sculpture at the Obando town hall in 2012',
      fil: 'Panandang pangkasaysayan at eskultura ng Sayaw sa Obando sa munisipyo noong 2012',
    },
    artist: 'Ramon FVelasquez',
    license: 'CC BY-SA 3.0',
    page: `${COMMONS}The_Town_of_Obando_historical_marker_and_Obando_Fertility_Rite_sculpture_at_the_town_hall_in_2012.jpg`,
  },
  'museo-de-la-parroquia': {
    width: 1200,
    height: 900,
    alt: {
      en: 'Exhibits inside the Museo de la Parroquia at Obando Church',
      fil: 'Mga eksibit sa loob ng Museo de la Parroquia sa Simbahan ng Obando',
    },
    artist: 'Obandoeño12345',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Museo_de_la_Parroquia_04.jpg`,
  },
  'municipal-hall': {
    width: 1200,
    height: 900,
    alt: {
      en: 'The new Municipal Hall of Obando',
      fil: 'Ang bagong Munisipyo ng Obando',
    },
    artist: 'FBenjr123',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}New_Municipal_Hall_of_Obando_06.jpg`,
  },
  'plaza-magsaysay': {
    width: 1200,
    height: 904,
    alt: {
      en: 'Plaza Magsaysay in Obando, August 2024',
      fil: 'Ang Plaza Magsaysay sa Obando, Agosto 2024',
    },
    artist: 'Ralff Nestor Nacor',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Plaza_Magsaysay,_Obando,_Bulacan,_Aug_2024.jpg`,
  },
  'peoples-park': {
    width: 1200,
    height: 904,
    alt: {
      en: "Obando People's Park, August 2024",
      fil: 'Ang Obando People’s Park, Agosto 2024',
    },
    artist: 'Ralff Nestor Nacor',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Obando_People%27s_Park,_Bulacan,_Aug_2024.jpg`,
  },
  'binuangan-wharf': {
    width: 1200,
    height: 900,
    alt: {
      en: 'A bamboo wharf and community notice board in Barangay Binuangan',
      fil: 'Isang daungang kawayan at paskilan ng barangay sa Binuangan',
    },
    artist: 'Judgefloro',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Jf0073Pascual_Obando_Fishing_Boatsfvf_42.JPG`,
  },
  'fishing-boat': {
    width: 1200,
    height: 900,
    alt: {
      en: 'A fishing boat on the water in Obando',
      fil: 'Isang bangkang pangisda sa Obando',
    },
    artist: 'Ralff Nestor Nacor',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Fishing_boat_in_Obando,_Bulacan.jpg`,
  },
  'tawiran-river-boats': {
    width: 1200,
    height: 900,
    alt: {
      en: 'Boats on the Meycauayan River seen from Tawiran Bridge',
      fil: 'Mga bangka sa Ilog Meycauayan mula sa Tulay ng Tawiran',
    },
    artist: 'Ralff Nestor Nacor',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Boats_in_Meycauayan_River_from_Tawiran_Bridge_in_Obando,_Bulacan.jpg`,
  },
  'fish-port': {
    width: 1200,
    height: 900,
    alt: {
      en: 'The fish port in Barangay Paliwas',
      fil: 'Ang daungan ng isda sa Barangay Paliwas',
    },
    artist: 'Judgefloro',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}JfPaliwasFishPortObandoBulacanfvf_05.JPG`,
  },
  'public-market': {
    width: 1200,
    height: 900,
    alt: {
      en: 'Obando Public Market by the river',
      fil: 'Ang Pamilihang Bayan ng Obando sa tabi ng ilog',
    },
    artist: 'Judgefloro',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}JfPublicMarketRiverObandoBulacanfvf_03.JPG`,
  },
  mangroves: {
    width: 1200,
    height: 904,
    alt: {
      en: 'Mangroves along the water in Obando, March 2023',
      fil: 'Mga bakawan sa tabing-tubig sa Obando, Marso 2023',
    },
    artist: 'Ralff Nestor Nacor',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Mangroves_in_Obando,_Bulacan,_March_2023.jpg`,
  },
  'fishpen-sunset': {
    width: 1200,
    height: 900,
    alt: {
      en: 'Sunset over a fish pen in Obando',
      fil: 'Paglubog ng araw sa isang fish pen sa Obando',
    },
    artist: 'Ralff Nestor Nacor',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Sunset_in_a_fish_pen_in_Obando,_Bulacan.jpg`,
  },
  'paco-tawiran-fishponds': {
    width: 1200,
    height: 900,
    alt: {
      en: 'Drone view of the Paco–Tawiran fish ponds',
      fil: 'Tanawin mula sa drone ng mga palaisdaan sa Paco–Tawiran',
    },
    artist: 'Patrickroque01',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Obando_Paco-Tawiran_fish_ponds_drone_(Obando,_Bulacan;_07-04-2026).jpg`,
  },
  'paco-aerial': {
    width: 1200,
    height: 900,
    alt: {
      en: 'Drone view of Barangay Paco',
      fil: 'Tanawin mula sa drone ng Barangay Paco',
    },
    artist: 'Patrickroque01',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Obando_Paco_drone_(Obando,_Bulacan;_07-04-2026).jpg`,
  },
  'paco-fishponds': {
    width: 1200,
    height: 900,
    alt: {
      en: 'Drone view of the fish ponds of Paco',
      fil: 'Tanawin mula sa drone ng mga palaisdaan sa Paco',
    },
    artist: 'Patrickroque01',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}Obando_Paco_fish_ponds_drone_(Obando,_Bulacan;_07-04-2026).jpg`,
  },
} satisfies Record<string, Entry>;

export type PhotoId = keyof typeof entries;

export const PHOTOS = Object.fromEntries(
  Object.entries(entries).map(([id, entry]) => [
    id,
    {
      ...entry,
      id,
      src: `/images/obando/${id}.webp`,
      srcSmall: `/images/obando/${id}-sm.webp`,
    },
  ])
) as Record<PhotoId, Photo>;

export const ALL_PHOTOS: Photo[] = Object.values(PHOTOS);
