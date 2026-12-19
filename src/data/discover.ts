import type { Bi } from '../lib/bilingual';
import type { PhotoId } from './photos';

export interface Landmark {
  id: string;
  name: Bi;
  place: Bi;
  photo: PhotoId;
  body: Bi;
  mapsQuery: string;
  barangaySlug?: string;
}

export interface FiestaDay {
  date: Bi;
  day: string;
  saint: string;
  photo: PhotoId;
  role: Bi;
  body: Bi;
}

export interface Milestone {
  year: string;
  title: Bi;
  body: Bi;
  featured?: boolean;
}

export interface Highlight {
  photo: PhotoId;
  kicker: Bi;
  title: Bi;
  body: Bi;
  href: string;
}

export const LANDMARKS: Landmark[] = [
  {
    id: 'obando-church',
    name: {
      en: 'Obando Church & National Shrine',
      fil: 'Simbahan at Pambansang Dambana ng Obando',
    },
    place: { en: 'Town proper', fil: 'Kabayanan' },
    photo: 'obando-church-facade',
    body: {
      en: 'San Pascual Baylón Parish and National Shrine of Nuestra Señora de Salambao. Franciscans built it in 1754; it was rebuilt in 1947 after the war and named a National Shrine in 2022.',
      fil: 'Parokya ni San Pascual Baylón at Pambansang Dambana ng Nuestra Señora de Salambao. Itinayo ng mga Pransiskano noong 1754, muling itinayo noong 1947 matapos ang digmaan, at idineklarang Pambansang Dambana noong 2022.',
    },
    mapsQuery: 'Obando Church, Obando, Bulacan',
    barangaySlug: 'pag-asa',
  },
  {
    id: 'museo',
    name: { en: 'Museo de la Parroquia', fil: 'Museo de la Parroquia' },
    place: { en: 'Inside the church grounds', fil: 'Sa bakuran ng simbahan' },
    photo: 'museo-de-la-parroquia',
    body: {
      en: 'The parish museum opened on December 19, 2020. It keeps church artifacts and the story of the three patron saints.',
      fil: 'Binuksan ang museo ng parokya noong Disyembre 19, 2020. Dito makikita ang mga gamit ng simbahan at ang kuwento ng tatlong patron.',
    },
    mapsQuery: 'Museo de la Parroquia, Obando Church, Obando, Bulacan',
    barangaySlug: 'pag-asa',
  },
  {
    id: 'monument',
    name: {
      en: 'Fertility Rites & Dance Monument',
      fil: 'Bantayog ng Sayaw sa Obando',
    },
    place: { en: 'Town proper', fil: 'Kabayanan' },
    photo: 'fertility-rites-monument',
    body: {
      en: 'A dancing couple set above the town’s historical marker, honoring the May rites that Rizal wrote into Noli Me Tángere.',
      fil: 'Magkapares na mananayaw sa ibabaw ng panandang pangkasaysayan ng bayan, parangal sa Sayaw sa Obando na isinulat ni Rizal sa Noli Me Tángere.',
    },
    mapsQuery: 'Obando Fertility Rites Monument, Obando, Bulacan',
  },
  {
    id: 'plaza',
    name: { en: 'Plaza Magsaysay', fil: 'Plaza Magsaysay' },
    place: { en: 'Town proper', fil: 'Kabayanan' },
    photo: 'plaza-magsaysay',
    body: {
      en: 'Obando’s refreshed town plaza, with planters, lamp posts, and a living green wall.',
      fil: 'Ang binagong liwasang-bayan ng Obando, may mga halaman, poste ng ilaw, at pader na luntian.',
    },
    mapsQuery: 'Plaza Magsaysay, Obando, Bulacan',
  },
  {
    id: 'binuangan',
    name: {
      en: 'Binuangan fishing community',
      fil: 'Pamayanang pangisda ng Binuangan',
    },
    place: {
      en: 'Brgy. Binuangan, by boat',
      fil: 'Brgy. Binuangan, sakay ng bangka',
    },
    photo: 'binuangan-wharf',
    body: {
      en: 'An island barangay on the Paliwas River, reached only by motorized boat. Fishing and aquaculture shape daily life here.',
      fil: 'Barangay na isla sa Ilog Paliwas na mararating lamang sakay ng de-motor na bangka. Pangingisda at palaisdaan ang buhay dito.',
    },
    mapsQuery: 'Binuangan, Obando, Bulacan',
    barangaySlug: 'binuangan',
  },
  {
    id: 'fishponds',
    name: {
      en: 'Paco–Tawiran fish ponds & mangroves',
      fil: 'Palaisdaan at bakawan ng Paco–Tawiran',
    },
    place: { en: 'Brgy. Paco & Tawiran', fil: 'Brgy. Paco at Tawiran' },
    photo: 'paco-tawiran-fishponds',
    body: {
      en: 'Ponds stitched together by dikes and mangrove edges. From above they show how much of Obando is still worked water.',
      fil: 'Mga palaisdaang pinagdugtong ng pilapil at bakawan. Mula sa itaas, kita kung gaano kalaki ang bahagi ng Obando na tubig na pinagkakakitaan.',
    },
    mapsQuery: 'Paco, Obando, Bulacan fishponds',
    barangaySlug: 'paco',
  },
  {
    id: 'fish-port',
    name: {
      en: 'Laureano R. Marquez Municipal Fish Port',
      fil: 'Laureano R. Marquez Municipal Fish Port',
    },
    place: { en: 'Brgy. Paliwas', fil: 'Brgy. Paliwas' },
    photo: 'fish-port',
    body: {
      en: 'The municipal fish port complex, where boats from the bay land their catch before dawn.',
      fil: 'Ang daungan ng isda ng bayan kung saan dumadaong ang mga bangka mula sa look bago mag-umaga.',
    },
    mapsQuery:
      'Laureano R. Marquez Municipal Fish Port, Paliwas, Obando, Bulacan',
    barangaySlug: 'paliwas',
  },
  {
    id: 'market',
    name: { en: 'Obando Public Market', fil: 'Pamilihang Bayan ng Obando' },
    place: {
      en: 'Brgy. Paliwas, riverside',
      fil: 'Brgy. Paliwas, tabing-ilog',
    },
    photo: 'public-market',
    body: {
      en: 'The riverside public market, the place to find the morning catch, from bangus to shellfish.',
      fil: 'Ang pamilihang bayan sa tabing-ilog, kung saan mabibili ang huli sa umaga, mula bangus hanggang lamang-dagat.',
    },
    mapsQuery: 'Obando Public Market, Obando, Bulacan',
    barangaySlug: 'paliwas',
  },
];

export const FIESTA_DAYS: FiestaDay[] = [
  {
    date: { en: 'May 17', fil: 'Mayo 17' },
    day: '1',
    saint: 'San Pascual Baylón',
    photo: 'san-pascual-baylon-procession',
    role: {
      en: 'Patron of the parish',
      fil: 'Patron ng parokya',
    },
    body: {
      en: 'The Franciscans brought his devotion in the 1700s. "Baylón" was read as "one who loves to dance." By tradition, couples hoping for a child, especially a son, dance for him.',
      fil: 'Dinala ng mga Pransiskano ang debosyon sa kanya noong 1700s. Ang "Baylón" ay inunawang "mahilig sumayaw." Ayon sa tradisyon, sumasayaw para sa kanya ang mag-asawang nagnanais ng anak, lalo na ng lalaki.',
    },
  },
  {
    date: { en: 'May 18', fil: 'Mayo 18' },
    day: '2',
    saint: 'Santa Clara',
    photo: 'santa-clara-procession',
    role: {
      en: 'Oldest patroness of Catanghalan',
      fil: 'Pinakamatandang patrona ng Catanghalan',
    },
    body: {
      en: 'Patroness of good weather, so devotees offer eggs. People seeking a spouse or a daughter sing "Santa Clarang pinong-pino" as they dance.',
      fil: 'Patrona ng magandang panahon kaya inaalayan siya ng itlog. Kinakanta ng mga naghahanap ng asawa o anak na babae ang "Santa Clarang pinong-pino" habang sumasayaw.',
    },
  },
  {
    date: { en: 'May 19', fil: 'Mayo 19' },
    day: '3',
    saint: 'Nuestra Señora de Salambao',
    photo: 'our-lady-of-salambao',
    role: {
      en: 'Patroness of fishing and good harvests',
      fil: 'Patrona ng pangingisda at masaganang ani',
    },
    body: {
      en: 'Fishermen netted her image in a salambáw, a raft-mounted net, on June 19, 1763. Her day closes the triduum with the biggest procession.',
      fil: 'Nahuli ng mga mangingisda ang kanyang imahen sa salambáw, isang lambat na nakakabit sa balsa, noong Hunyo 19, 1763. Ang kanyang araw ang nagtatapos sa tatlong araw na pista.',
    },
  },
];

export const FIESTA_TIPS: Bi[] = [
  {
    en: 'Each day starts with a morning Mass, then the procession and street dancing.',
    fil: 'Nagsisimula ang bawat araw sa misa sa umaga, kasunod ang prusisyon at sayaw sa kalye.',
  },
  {
    en: 'Streets near the church close to vehicles. Come early, or park outside the town proper and walk.',
    fil: 'Isinasara sa sasakyan ang mga kalye malapit sa simbahan. Pumunta nang maaga, o pumarada sa labas ng kabayanan at maglakad.',
  },
  {
    en: 'May is hot and the rainy season can begin. Bring water, a hat, and an umbrella.',
    fil: 'Mainit tuwing Mayo at maaaring magsimula ang tag-ulan. Magdala ng tubig, sumbrero, at payong.',
  },
  {
    en: 'This is a religious rite. Dress modestly inside the church and ask before photographing devotees up close.',
    fil: 'Ito ay ritwal na panrelihiyon. Magdamit nang maayos sa loob ng simbahan at magpaalam bago kunan nang malapitan ang mga deboto.',
  },
];

export const MILESTONES: Milestone[] = [
  {
    year: 'c. 900',
    title: { en: 'Binwangan in copper', fil: 'Binwangan sa tanso' },
    body: {
      en: 'The Laguna Copperplate Inscription names "Binwangan," a place many historians link to today’s Binuangan.',
      fil: 'Binanggit ng Laguna Copperplate Inscription ang "Binwangan," na iniuugnay ng maraming historyador sa Binuangan ngayon.',
    },
  },
  {
    year: '1734',
    title: {
      en: 'On the Murillo Velarde map',
      fil: 'Sa mapa ni Murillo Velarde',
    },
    body: {
      en: '"Vinuangan" appears beside Polo and Meycauayan on the Jesuit cartographer’s map of the islands.',
      fil: 'Lumitaw ang "Vinuangan" katabi ng Polo at Meycauayan sa mapa ng Heswitang kartograpo.',
    },
  },
  {
    year: '1753',
    title: { en: 'A town is born', fil: 'Isinilang ang bayan' },
    body: {
      en: 'On May 14, a decree of Governor-General José Francisco de Obando y Solís separates the town from Polo and gives it his name.',
      fil: 'Noong Mayo 14, inihiwalay sa Polo ang bayan sa bisa ng dekreto ni Gobernador-Heneral José Francisco de Obando y Solís, at ipinangalan sa kanya.',
    },
    featured: true,
  },
  {
    year: '1754',
    title: { en: 'The church rises', fil: 'Itinayo ang simbahan' },
    body: {
      en: 'Franciscans build the church on April 29 and bring the devotion to San Pascual Baylón.',
      fil: 'Itinayo ng mga Pransiskano ang simbahan noong Abril 29 at dinala ang debosyon kay San Pascual Baylón.',
    },
  },
  {
    year: '1763',
    title: { en: 'Caught in a net', fil: 'Nahuli sa lambat' },
    body: {
      en: 'On June 19, fishermen pull the image of Our Lady of Salambao from the water in their salambáw.',
      fil: 'Noong Hunyo 19, naiahon ng mga mangingisda ang imahen ng Mahal na Birhen ng Salambao gamit ang kanilang salambáw.',
    },
    featured: true,
  },
  {
    year: '1887',
    title: { en: 'Written into the Noli', fil: 'Isinulat sa Noli' },
    body: {
      en: 'Rizal’s Noli Me Tángere credits the Obando dance for the birth of María Clara.',
      fil: 'Sa Noli Me Tángere ni Rizal, iniuugnay sa Sayaw sa Obando ang pagsilang ni María Clara.',
    },
  },
  {
    year: '1903',
    title: { en: 'Merged with Polo', fil: 'Isinanib sa Polo' },
    body: {
      en: 'Act No. 932 folds Obando back into Polo under the American civil government.',
      fil: 'Isinanib muli ang Obando sa Polo sa bisa ng Act No. 932 sa ilalim ng pamahalaang Amerikano.',
    },
  },
  {
    year: '1907',
    title: { en: 'Independent again', fil: 'Muling nagsarili' },
    body: {
      en: 'On August 10, Obando becomes its own town of Bulacan once more.',
      fil: 'Noong Agosto 10, muling naging hiwalay na bayan ng Bulacan ang Obando.',
    },
  },
  {
    year: '1947',
    title: {
      en: 'Rebuilt after the war',
      fil: 'Muling itinayo matapos ang digmaan',
    },
    body: {
      en: 'Fire in World War II destroyed the church and the original saint images. The parish rebuilt it in 1947.',
      fil: 'Sinunog ng digmaan ang simbahan at ang orihinal na mga imahen. Muli itong itinayo ng parokya noong 1947.',
    },
  },
  {
    year: '1972',
    title: { en: 'The dance returns', fil: 'Bumalik ang sayaw' },
    body: {
      en: 'Banned after the war, the street dance is revived by Fr. Rome R. Fernández and Obando’s culture commission.',
      fil: 'Ipinagbawal matapos ang digmaan, muling binuhay ang sayaw ni P. Rome R. Fernández at ng komisyon sa kultura ng Obando.',
    },
    featured: true,
  },
  {
    year: '1975',
    title: {
      en: 'Land returns from Navotas',
      fil: 'Lupang ibinalik mula Navotas',
    },
    body: {
      en: 'Presidential Decree 646 returns about 1.78 km² of Gasak, Navotas, now Barangay Salambao.',
      fil: 'Ibinalik ng Presidential Decree 646 ang humigit-kumulang 1.78 km² ng Gasak, Navotas, na ngayon ay Barangay Salambao.',
    },
  },
  {
    year: '2020',
    title: { en: 'A museum for the parish', fil: 'Museo ng parokya' },
    body: {
      en: 'Museo de la Parroquia opens at the church on December 19.',
      fil: 'Binuksan ang Museo de la Parroquia sa simbahan noong Disyembre 19.',
    },
  },
  {
    year: '2022',
    title: { en: 'A National Shrine', fil: 'Pambansang Dambana' },
    body: {
      en: 'On March 25 the church is solemnly declared the National Shrine of Nuestra Señora de Salambao.',
      fil: 'Noong Marso 25, pormal na idineklara ang simbahan bilang Pambansang Dambana ng Nuestra Señora de Salambao.',
    },
    featured: true,
  },
];

export const HOME_MILESTONE_YEARS = [
  '1753',
  '1754',
  '1763',
  '1887',
  '1907',
  '1972',
  '2022',
];

export const HERITAGE_HIGHLIGHTS: Highlight[] = [
  {
    photo: 'salambao-altar',
    kicker: { en: 'National Shrine', fil: 'Pambansang Dambana' },
    title: { en: 'Our Lady of Salambao', fil: 'Mahal na Birhen ng Salambao' },
    body: {
      en: 'Netted from the bay in 1763, she is Obando’s patroness of fishing and good harvests.',
      fil: 'Naiahon mula sa look noong 1763, siya ang patrona ng pangingisda at masaganang ani ng Obando.',
    },
    href: '/discover#fiesta',
  },
  {
    photo: 'fertility-rites-monument',
    kicker: { en: 'Every May 17–19', fil: 'Tuwing Mayo 17–19' },
    title: { en: 'Sayaw sa Obando', fil: 'Sayaw sa Obando' },
    body: {
      en: 'Three days of Mass, procession, and fandango in the streets for a child, a spouse, or good fortune.',
      fil: 'Tatlong araw ng misa, prusisyon, at pandanggo sa kalye para sa anak, asawa, o suwerte.',
    },
    href: '/discover#fiesta',
  },
  {
    photo: 'town-nhc-marker',
    kicker: { en: 'Marked in 1973', fil: 'Minarkahan noong 1973' },
    title: { en: 'Ang Bayan ng Obando', fil: 'Ang Bayan ng Obando' },
    body: {
      en: 'The National Historical Commission marker tells the town’s story from Catanghalan to today.',
      fil: 'Isinasalaysay ng panandang pangkasaysayan ng NHC ang kuwento ng bayan mula Catanghalan hanggang ngayon.',
    },
    href: '/discover#history',
  },
];

export const COASTAL_FACTS: { value: string; label: Bi }[] = [
  {
    value: '16 km',
    label: { en: 'from Manila', fil: 'mula Maynila' },
  },
  {
    value: '2',
    label: {
      en: 'rivers: Meycauayan and Pinagkabalian',
      fil: 'ilog: Meycauayan at Pinagkabalian',
    },
  },
  {
    value: '3',
    label: {
      en: 'creeks: Paco, Hulo, and Pag-asa',
      fil: 'sapa: Paco, Hulo, at Pag-asa',
    },
  },
  {
    value: '2',
    label: {
      en: 'barangays reached only by boat',
      fil: 'barangay na mararating lamang sa bangka',
    },
  },
];

export const GALLERY: PhotoId[] = [
  'obando-church-interior',
  'fiesta-banners',
  'mangroves',
  'tawiran-river-boats',
  'fishpen-sunset',
  'town-hall-marker-sculpture',
  'peoples-park',
  'fishing-boat',
  'church-nhi-marker',
];
