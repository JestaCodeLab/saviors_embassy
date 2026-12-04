export type Photo = { src: string; alt: string; thumb?: string };

export type Album = { slug: string; title: string; date: string; cover: string; photos: Photo[] };

export type ChurchEvent = {
  slug: string;
  title: string;
  theme: string;
  scripture: string;
  quote: string;
  tag: string;
  recap: string;
  guestTitle: string;
  guestPhoto: string;
  series: string; // sermon series slug
  description: string;
  startsAt: string; // ISO, Ghana time (UTC)
  endsAt: string;
  timeLabel: string;
  host: string;
  guest: string;
  venue: string;
  flyer: string;
  featured: boolean;
  programme: { title: string; date: string; detail: string }[];
  gallery: Photo[];
};

export type Sermon = {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  service: string;
  preacher: string;
  audiomackUrl: string;
  series: string; // series slug or ""
  part: number;
  image?: string; // featured image in WordPress, or the Audiomack cover
};

export type Series = { slug: string; title: string; description: string; image: string; badge: string };

export type Banner = {
  eyebrow: string;
  title: string;
  text: string;
  image: string;
  mobileImage?: string; // tall picture for phones
  buttonLabel: string;
  buttonLink: string;
  secondLabel: string;
  secondLink: string;
};

export type Pastor = { photo: string; word: string; bio: string };

export type Short = { id: string; title: string; tag: string; poster: string; video: string; youtube: string; instagram?: string };

export type Giving = {
  momoNetwork: string;
  momoNumber: string;
  momoName: string;
  bankName: string;
  bankBranch: string;
  bankAccountName: string;
  bankAccountNumber: string;
  partnerUrl: string;
};

export type Content = {
  albums: Album[];
  banners: Banner[];
  shorts: Short[];
  pastor: Pastor;
  events: ChurchEvent[];
  sermons: Sermon[];
  series: Series[];
  giving: Giving;
};
