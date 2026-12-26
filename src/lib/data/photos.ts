export interface PhotoCredit {
  src: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
}

export const HERO_PHOTO: PhotoCredit = {
  src: "/images/hero-everest.jpg",
  width: 1280,
  height: 853,
  alt: "Mount Everest towering above snow-covered ridges in the Khumbu region of Nepal",
  title: "Everest, Himalayas",
  author: "Vyacheslav Argenberg",
  license: "CC BY 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0",
  sourceUrl: "https://commons.wikimedia.org/wiki/File:Everest,_Himalayas.jpg",
};

export const ROUTE_PHOTOS: Record<string, PhotoCredit> = {
  "everest-base-camp": {
    src: "/images/routes/everest-base-camp.jpg",
    width: 1200,
    height: 676,
    alt: "Everest Base Camp beside the Khumbu Glacier with prayer flags in Nepal",
    title: "Everest Base camp in Nepal, photographed on November 29, 2023",
    author: "Billjones94",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Everest_Base_camp_in_Nepal,_photographed_on_November_29,_2023.jpg",
  },
  "annapurna-base-camp": {
    src: "/images/routes/annapurna-base-camp.jpg",
    width: 1200,
    height: 900,
    alt: "Trekker overlooking the south face of Annapurna I at morning light in Nepal",
    title: "Annapurna I, south face",
    author: "KarimRi at English Wikipedia",
    license: "Public domain",
    licenseUrl: "https://commons.wikimedia.org/wiki/Commons:Licensing",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Annapurna_I,_south_face.jpg",
  },
  "annapurna-circuit": {
    src: "/images/routes/annapurna-circuit.jpg",
    width: 1200,
    height: 898,
    alt: "Partially frozen turquoise lake below snow-capped ridges near Manang on the Annapurna Circuit",
    title: "Manang Lake",
    author: "Liran Ben Yehuda",
    license: "Public domain",
    licenseUrl: "https://commons.wikimedia.org/wiki/Commons:Licensing",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Manang_Lake.JPG",
  },
  "manaslu-circuit": {
    src: "/images/routes/manaslu-circuit.jpg",
    width: 1200,
    height: 560,
    alt: "First morning light hitting high peaks along the Larkya La section of the Manaslu Circuit",
    title: "Larke La Manaslu Circuit 18",
    author: "Nabin K. Sapkota",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Larke_La_Manaslu_Circuit_18.jpg",
  },
  "langtang-valley": {
    src: "/images/routes/langtang-valley.jpg",
    width: 1200,
    height: 800,
    alt: "Snow-covered Himalayan peaks rising above dark ridges in Langtang Valley, Nepal",
    title: "Langtang DSC 0609 copy",
    author: "Supradai",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Langtang_DSC_0609_copy.jpg",
  },
  "upper-mustang": {
    src: "/images/routes/upper-mustang.jpg",
    width: 1200,
    height: 800,
    alt: "Red monastery rooftop and prayer flags overlooking arid cliffs in Lo Manthang, Upper Mustang, Nepal",
    title: "Mustang-Lo Manthang-11-Dachausflug-2015-gje",
    author: "Gerd Eichmann",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Mustang-Lo_Manthang-11-Dachausflug-2015-gje.jpg",
  },
  "kanchenjunga": {
    src: "/images/routes/kanchenjunga.jpg",
    width: 1200,
    height: 800,
    alt: "Sunlit snow-covered massif of Kanchenjunga rising above eastern Nepal foothills",
    title: "Mt Kanchenjunga",
    author: "Bhattaraibinod3",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Mt_Kanchenjunga.jpg",
  },
};

export const ALL_CREDITED_PHOTOS: PhotoCredit[] = [
  HERO_PHOTO,
  ROUTE_PHOTOS["everest-base-camp"],
  ROUTE_PHOTOS["annapurna-base-camp"],
  ROUTE_PHOTOS["annapurna-circuit"],
  ROUTE_PHOTOS["manaslu-circuit"],
  ROUTE_PHOTOS["langtang-valley"],
  ROUTE_PHOTOS["upper-mustang"],
  ROUTE_PHOTOS["kanchenjunga"],
];
