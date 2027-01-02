export interface SitePhoto {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export const HERO_PHOTO: SitePhoto = {
  src: "/images/hero-everest.jpg",
  width: 1600,
  height: 900,
  alt: "Panoramic view of Mount Everest, Lhotse, and Ama Dablam rising above the Khumbu Valley trail in Nepal",
};

export const ROUTE_PHOTOS: Record<string, SitePhoto> = {
  "everest-base-camp": {
    src: "/images/routes/everest-base-camp.jpg",
    width: 1200,
    height: 900,
    alt: "Trekkers walking along the Everest Base Camp trail toward Everest, Lhotse, and Ama Dablam in Nepal",
  },
  "annapurna-base-camp": {
    src: "/images/routes/annapurna-base-camp.jpg",
    width: 1280,
    height: 959,
    alt: "Trekkers crossing the snowy Annapurna Sanctuary toward Machhapuchhre and the Annapurna massif in Nepal",
  },
  "annapurna-circuit": {
    src: "/images/routes/annapurna-circuit.jpg",
    width: 1200,
    height: 900,
    alt: "High-altitude trail along the Annapurna Circuit overlooking Manang valley and snow-capped Himalayan peaks",
  },
  "manaslu-circuit": {
    src: "/images/routes/manaslu-circuit.jpg",
    width: 1600,
    height: 899,
    alt: "Morning sunlight hitting Mount Manaslu above Sama Gaon village and monastery on the Manaslu Circuit",
  },
  "langtang-valley": {
    src: "/images/routes/langtang-valley.jpg",
    width: 1600,
    height: 1200,
    alt: "Snow-covered Langtang Lirung glacier and high alpine valley in Langtang National Park, Nepal",
  },
  "upper-mustang": {
    src: "/images/routes/upper-mustang.jpg",
    width: 1200,
    height: 670,
    alt: "Walled city and monastery of Lo Manthang framed by arid ridges and Himalayan peaks in Upper Mustang, Nepal",
  },
  "kanchenjunga": {
    src: "/images/routes/kanchenjunga.jpg",
    width: 560,
    height: 402,
    alt: "Snow-covered Kanchenjunga massif framed by glaciated valley ridges under a clear blue sky in eastern Nepal",
  },
};
