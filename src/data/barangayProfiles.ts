import type { Bi } from '../lib/bilingual';
import type { PhotoId } from './photos';

export interface BarangayProfile {
  blurb: Bi;
  photos: PhotoId[];
}

export const CLASSIFICATION_LABELS: Record<string, Bi> = {
  'Town Center': { en: 'Town center', fil: 'Kabayanan' },
  'Coastal / Waterfront': { en: 'Coastal & waterfront', fil: 'Baybayin' },
  'Mainland Residential': { en: 'Mainland residential', fil: 'Kalupaan' },
};

export const BARANGAY_PROFILES: Record<string, BarangayProfile> = {
  binuangan: {
    blurb: {
      en: 'An island barangay on the Paliwas River, reached by motorized boat. Fishing and aquaculture shape daily life, and historians link its name to “Binwangan” in the Laguna Copperplate Inscription of about 900 AD.',
      fil: 'Barangay na isla sa Ilog Paliwas na nararating sakay ng de-motor na bangka. Pangingisda at palaisdaan ang buhay dito, at iniuugnay ng mga historyador ang pangalan nito sa “Binwangan” sa Laguna Copperplate Inscription noong mga taong 900.',
    },
    photos: ['binuangan-wharf', 'fishing-boat'],
  },
  catanghalan: {
    blurb: {
      en: 'One of the old barrios of Obando. By tradition, Santa Clara, honored on the second day of the May fiesta, is its oldest patroness.',
      fil: 'Isa sa mga lumang baryo ng Obando. Ayon sa tradisyon, si Santa Clara, na pinararangalan sa ikalawang araw ng pista tuwing Mayo, ang pinakamatandang patrona nito.',
    },
    photos: [],
  },
  hulo: {
    blurb: {
      en: 'A residential barangay on Hulo Creek, one of three creeks that cross the town.',
      fil: 'Barangay na tirahan sa tabi ng Sapa ng Hulo, isa sa tatlong sapang dumadaan sa bayan.',
    },
    photos: [],
  },
  lawa: {
    blurb: {
      en: 'A waterside barangay where homes sit beside fish farms, linking the town’s central road to the ponds and waterways around it.',
      fil: 'Barangay sa tabing-tubig kung saan magkatabi ang mga bahay at palaisdaan, nag-uugnay sa gitnang kalsada ng bayan at sa mga palaisdaan at daluyan ng tubig sa paligid.',
    },
    photos: [],
  },
  paco: {
    blurb: {
      en: 'Fish ponds cover much of Paco, as these drone photos show, and Paco Creek runs through it toward the Paco–Tawiran waterways.',
      fil: 'Natatakpan ng palaisdaan ang malaking bahagi ng Paco, gaya ng makikita sa mga larawang kuha ng drone, at dumadaan dito ang Sapa ng Paco papunta sa mga daluyan ng Paco–Tawiran.',
    },
    photos: ['paco-aerial', 'paco-fishponds'],
  },
  'pag-asa': {
    blurb: {
      en: 'The town proper (Poblacion). Here stand the San Pascual Baylón Parish and National Shrine of Our Lady of Salambao, where the May 17–19 fertility dance begins, and the Museo de la Parroquia on the church grounds.',
      fil: 'Ang kabayanan (Poblacion). Narito ang Parokya ni San Pascual Baylón at Pambansang Dambana ng Mahal na Birhen ng Salambao, kung saan nagsisimula ang sayaw tuwing Mayo 17–19, at ang Museo de la Parroquia sa bakuran ng simbahan.',
    },
    photos: ['obando-church-facade', 'museo-de-la-parroquia'],
  },
  paliwas: {
    blurb: {
      en: 'The seat of local government: the Municipal Hall and the Rural Health Unit are here, along with the riverside public market and the Laureano R. Marquez Municipal Fish Port.',
      fil: 'Sentro ng pamahalaang bayan: narito ang Munisipyo at ang Rural Health Unit, kasama ang pamilihang bayan sa tabing-ilog at ang Laureano R. Marquez Municipal Fish Port.',
    },
    photos: ['municipal-hall', 'fish-port', 'public-market'],
  },
  panghulo: {
    blurb: {
      en: 'Obando’s most populous barangay and its southern gateway, on the boundary with Valenzuela City. Commuter and commercial traffic to Metro Manila passes through here.',
      fil: 'Ang pinakamataong barangay ng Obando at ang daanan nito sa timog, sa hangganan ng Lungsod ng Valenzuela. Dito dumaraan ang mga biyahero at kalakal papuntang Metro Manila.',
    },
    photos: [],
  },
  salambao: {
    blurb: {
      en: 'Named after the salambáw, the raft-mounted fishing net in which, by tradition, fishermen found the image of Our Lady of Salambao in 1763. Fishing and fish farming remain its livelihood.',
      fil: 'Ipinangalan sa salambáw, ang lambat-pangisda sa balsa kung saan, ayon sa tradisyon, natagpuan ng mga mangingisda ang imahen ng Mahal na Birhen ng Salambao noong 1763. Pangingisda at palaisdaan pa rin ang kabuhayan dito.',
    },
    photos: [],
  },
  'san-pascual': {
    blurb: {
      en: 'Named for San Pascual Baylón, the town’s patron, honored on May 17, the first day of the fiesta.',
      fil: 'Ipinangalan kay San Pascual Baylón, ang patron ng bayan, na pinararangalan tuwing Mayo 17, ang unang araw ng pista.',
    },
    photos: [],
  },
  tawiran: {
    blurb: {
      en: 'A riverside barangay where fishing boats line the Meycauayan River and fish ponds stretch toward Paco.',
      fil: 'Barangay sa tabing-ilog kung saan nakahanay ang mga bangkang pangisda sa Ilog Meycauayan at umaabot ang mga palaisdaan hanggang Paco.',
    },
    photos: ['paco-tawiran-fishponds', 'tawiran-river-boats'],
  },
};
