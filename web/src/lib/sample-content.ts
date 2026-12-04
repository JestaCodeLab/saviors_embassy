import type { ChurchEvent, Content, Sermon } from "./types";

// Used only while WORDPRESS_URL is empty. Bracketed text mirrors the design's placeholders.
const base = { quote: "", tag: "", recap: "", guest: "", guestTitle: "", guestPhoto: "", series: "", host: "Pastor BB Gilord", venue: "Empire of Grace", timeLabel: "6:00PM each night" };

const events: ChurchEvent[] = [
  {
    ...base,
    slug: "yat-summit-2026",
    title: "YAT Summit 2026",
    theme: "The Youth in Egypt",
    scripture: "Genesis 39:1",
    tag: "Youth",
    description: "Three nights for young people at the Empire of Grace, every night at 6:00PM.",
    startsAt: "2026-12-06T18:00:00Z",
    endsAt: "2026-12-08T21:00:00Z",
    guest: "Proph. Alex Akosa",
    guestTitle: "[Ministry / church]",
    series: "yat-summit-2026",
    flyer: "/images/flyer-yat.jpg",
    featured: true,
    programme: [
      { title: "Night 1", date: "Sun 6 Dec", detail: "6:00PM · [Session focus]" },
      { title: "Night 2", date: "Mon 7 Dec", detail: "6:00PM · [Session focus]" },
      { title: "Night 3", date: "Tue 8 Dec", detail: "6:00PM · [Session focus]" },
    ],
    gallery: [],
  },
  {
    ...base,
    slug: "secure",
    title: "Secure",
    theme: "5 days of prayer & fasting",
    scripture: "Joel 2:15",
    quote: "Blow the trumpet in Zion, sanctify a fast, call a solemn assembly.",
    description: "For five nights the church gathered at the Empire of Grace to pray and fast together, answering the call of Joel 2:15.",
    recap: "[Recap: the focus of each night, testimonies shared, and what God did during the programme.]",
    startsAt: "2026-11-23T18:00:00Z",
    endsAt: "2026-11-27T21:00:00Z",
    series: "secure",
    flyer: "/images/flyer-secure.jpg",
    featured: false,
    programme: [],
    gallery: [
      { src: "/images/worship.jpg", alt: "Members worshipping during Secure" },
      { src: "/images/rejoicing.jpg", alt: "A worshipper rejoicing" },
      { src: "/images/ministering.jpg", alt: "Pastor BB Gilord ministering" },
      { src: "/images/prayer.jpg", alt: "The congregation in prayer" },
      { src: "/images/master-class-photo.jpg", alt: "Pastor BB Gilord preaching" },
      { src: "/images/pastor.jpg", alt: "Pastor BB Gilord" },
    ],
  },
];

const G = "Gethsemane Experience";
const J = "The Jesus Master Class";
const S = "SECURE";
const rows: [string, string, string, number][] = [
  ["2026-12-01", G, "", 0], ["2026-11-29", J, "sunday-series", 4], ["2026-11-27", S, "secure", 5],
  ["2026-11-26", S, "secure", 4], ["2026-11-25", S, "secure", 3], ["2026-11-24", S, "secure", 2],
  ["2026-11-23", S, "secure", 1], ["2026-11-22", J, "sunday-series", 3], ["2026-11-17", G, "", 0],
  ["2026-11-15", J, "sunday-series", 2], ["2026-11-10", G, "", 0], ["2026-11-08", J, "sunday-series", 1],
  ["2026-10-30", "Voices in the Night", "", 0],
];
const sermons: Sermon[] = rows.map(([date, service, series, part]) => ({
  id: date, date, service, series, part, title: "[Message title]", preacher: "Pastor BB Gilord", audiomackUrl: "",
}));

export const sampleContent: Content = {
  albums: [], // event photos form albums automatically
  pastor: { photo: "", word: "", bio: "" }, // empty = built-in photo and placeholders
  shorts: ["worship", "rejoicing", "ministering", "prayer", "master-class-photo", "pastor"].map((image, i) => ({
    id: String(i + 1), title: `[Skit title ${i + 1}]`, tag: "Skit", poster: `/images/${image}.jpg`, video: "", youtube: "",
  })),
  banners: [], // empty = the built-in banner slides
  events,
  sermons,
  series: [
    { slug: "secure", title: "Secure", badge: "5 nights", image: "/images/flyer-secure.jpg", description: "Five days of prayer and fasting with Pastor BB Gilord." },
    { slug: "sunday-series", title: "[Series name]", badge: "Sunday series", image: "/images/master-class-photo.jpg", description: "[One or two lines on what this series is about.]" },
    { slug: "yat-summit-2026", title: "YAT Summit 2026: The Youth in Egypt", badge: "Coming soon", image: "/images/flyer-yat.jpg", description: "Genesis 39:1. Three nights with Pastor BB Gilord and guest Proph. Alex Akosa." },
  ],
  giving: { momoNetwork: "", momoNumber: "", momoName: "", bankName: "", bankBranch: "", bankAccountName: "", bankAccountNumber: "", partnerUrl: "" },
};
