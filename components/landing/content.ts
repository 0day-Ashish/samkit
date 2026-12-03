/*
 * ALL editable copy and images live in this file.
 *
 * Images: every `img` field is a path under /public (e.g. "/images/hero.jpg").
 * Leave it as "" to show the styled placeholder. The `hint` text is only
 * shown on the placeholder, so you know which picture goes where.
 */

export type Pic = { img: string; hint: string; tone?: "dark" | "light" | "warm" | "sky" | "steel" };

export const BRAND = "TWINTYRE";
export const LEGAL_NAME = "TWINTYRE CARBONLOOP";

export const contact = {
  address: ["722+723/3 GIDC Halol New II,", "Maswad, Halol, Panchmahal,", "Gujarat 389350, India"],
  mapUrl: "https://maps.app.goo.gl/9PHgzx9V72AE5Hd58",
  directions: "Get directions",
  email: "info@twintyre.com",
  people: [
    { name: "Samkit Jain", phone: "+91 76240 71955", tel: "+917624071955" },
    { name: "Yash Jain", phone: "+91 95589 16102", tel: "+919558916102" },
  ],
};

export const nav = {
  primary: "What we make",
  contact: "Contact us",
};

export const preloader: Pic = {
  img: "",
  hint: "Preloader background — dark 3D render of stacked / shredded tyres",
  tone: "dark",
};

export const hero = {
  image: { img: "", hint: "Hero — Halol plant exterior at dusk, tall (portrait crop works best)", tone: "sky" } as Pic,
  tagline: ["Giving tyres a new life.", "Powering a circular future."],
  badgeLabel: "Carbon",
  badgeValue: "Loop",
  info: "Tyre recycling manufacturer based in Halol, India. Turning end-of-life tyres into valuable raw materials.",
};

export const idea = {
  num: 1,
  label: ["A new generation of", "sustainable manufacturing."],
  big: "Twintyre Carbonloop is a tyre recycling manufacturing company based in Halol, India. Founded by two brothers, Samkit Jain and Yash Jain, on a shared vision of creating meaningful industrial value while contributing to a more sustainable environment.",
  object: { img: "", hint: "3D object — tyre / rubber granules cut-out on transparent background", tone: "dark" } as Pic,
  small:
    "We believe that end-of-life tyres should not simply become waste. With the right technology, responsible processes and a commitment to resource recovery, they can be transformed into valuable raw materials for various industries.",
  images: [
    { img: "", hint: "Close-up — end-of-life tyres", tone: "steel" },
    { img: "", hint: "Close-up — crumb rubber", tone: "dark" },
  ] as Pic[],
};

export const stats = {
  image: { img: "", hint: "Dark 3D render — plant / tyre", tone: "dark" } as Pic,
  items: [
    { label: "Forms of recycled rubber", side: "", value: "3" },
    { label: "Founded by", side: "Brothers", value: "2" },
    { label: "Based in", side: "Gujarat, India", value: "Halol" },
  ],
};

export const location = {
  num: 2,
  title: "What we make",
  image: { img: "", hint: "Plant exterior / tyre stockpile — daylight", tone: "sky" } as Pic,
  kicker: ["From discarded tyres", "to recycled rubber"],
  body: "Our focus is on processing discarded tyres into different forms of recycled rubber — dependable raw materials for industries looking for reliable recycled rubber solutions.",
  cards: [
    {
      title: ["Rubber", "powder"],
      text: "Finely ground recycled rubber for compounding and new rubber products.",
      image: { img: "", hint: "Rubber powder close-up", tone: "dark" } as Pic,
      icon: "stack",
    },
    {
      title: ["Crumb", "rubber"],
      text: "Graded crumb rubber recovered from end-of-life tyres.",
      image: { img: "", hint: "Crumb rubber close-up", tone: "steel" } as Pic,
      icon: "rollers",
    },
    {
      title: ["Rubber", "granules"],
      text: "Clean, sized granules for surfaces, flooring and moulded products.",
      image: { img: "", hint: "Rubber granules close-up", tone: "warm" } as Pic,
      icon: "tyre",
    },
  ],
};

export const closer = {
  image: { img: "", hint: "Tyres in the recycling process — motion blur", tone: "steel" } as Pic,
  label: ["Bringing discarded tyres", "back into the resource cycle"],
  lead: "Waste is a resource.",
  text: "We aim to reduce waste, promote material recovery and support industries looking for reliable recycled rubber solutions.",
};

export const map = {
  items: [
    // TODO: confirm distances with the client
    { value: "40", unit: ["Km to", "Vadodara"], label: "To Vadodara" },
    { value: "18", unit: ["Km to", "highway"], label: "To national highway" },
  ],
};

export const applications = {
  label: ["Recycled rubber for", "the industries of tomorrow"],
  slides: [
    {
      image: { img: "", hint: "Road / asphalt surface", tone: "steel" } as Pic,
      text: "Crumb rubber for road construction and rubber-modified bitumen — giving tyres a second life on the road.",
    },
    {
      image: { img: "", hint: "Sports track / playground surface", tone: "sky" } as Pic,
      text: "Rubber granules for sports surfaces, playgrounds and safety flooring.",
    },
    {
      image: { img: "", hint: "Moulded rubber products", tone: "warm" } as Pic,
      text: "Rubber powder for compounding, moulded products, mats and new rubber goods.",
    },
  ],
};

export const plan = {
  num: 3,
  label: "Our Halol facility",
  title: ["Built for", "the future"],
  model: { img: "", hint: "3D model — Halol plant, white/clay render", tone: "light" } as Pic,
  button: "See the facility",
};

export const products = {
  num: 4,
  title: "Vision",
  image: { img: "", hint: "Founders at the plant / stacked tyres", tone: "sky" } as Pic,
  kicker: ["Two brothers. One vision.", "A shared commitment to the future."],
  body: "Twintyre Carbonloop was founded with a common ambition: to build a progressive manufacturing business in the field of tyre recycling.",
  second: {
    image: { img: "", hint: "Recycling line in operation", tone: "steel" } as Pic,
    text: "Our journey begins with a simple idea: to turn an environmental challenge into an industrial opportunity.",
  },
  quote: {
    image: { img: "", hint: "Plant / product shot", tone: "sky" } as Pic,
    thumb: { img: "", hint: "Founders portrait", tone: "light" } as Pic,
    name: ["Samkit Jain & Yash Jain,", "Founders"],
    cta: ["Word from", "the founders"],
  },
};

export const rnd = {
  num: 5,
  title: "Values",
  image: { img: "", hint: "Clean plant interior", tone: "light" } as Pic,
  kicker: ["Quality must come", "before profits"],
  body: "We see financial success not as the primary objective, but as a natural outcome of doing things right.",
  objects: [
    { img: "", hint: "Object — tyre slice", tone: "dark" },
    { img: "", hint: "Object — rubber block", tone: "light" },
    { img: "", hint: "Object — steel wire", tone: "steel" },
    { img: "", hint: "Object — granule", tone: "warm" },
  ] as Pic[],
  objectsText: "With the right technology and responsible processes, every discarded tyre becomes a valuable raw material.",
  bigTitle: "Quality before profit",
  bigText: "We have always believed that quality must come before profits.",
  sideImage: { img: "", hint: "Founders / team at work", tone: "warm" } as Pic,
  sideText:
    "Our true ambition goes beyond building a successful business. It is to create meaningful employment, contribute to industrial growth and to the economy.",
  numbers: [
    { label: ["Forms of", "recycled rubber"], value: "3" },
    { label: ["Founding", "brothers"], value: "2" },
    { label: ["Shared", "vision"], value: "1" },
  ],
  gallery: [
    { img: "", hint: "Gallery — plant", tone: "light" },
    { img: "", hint: "Gallery — machinery", tone: "steel" },
    { img: "", hint: "Gallery — team", tone: "warm" },
  ] as Pic[],
};

export const quality = {
  num: 6,
  title: "Philosophy",
  image: { img: "", hint: "Workers at the recycling line", tone: "warm" } as Pic,
  kicker: ["Quality is our foundation.", "Employment is our contribution."],
  body: "Economic growth is our purpose. Profit is simply the by-product.",
  second: { img: "", hint: "Quality check of recycled rubber", tone: "light" } as Pic,
  secondLabel: ["Quality is our", "foundation"],
};

export const comfort = {
  lead: "Turning an environmental challenge into an industrial opportunity.",
  text: " Our true ambition goes beyond building a successful business — it is to create meaningful employment, contribute to industrial growth and strengthen the economy.",
  cards: [
    {
      title: ["Quality first"],
      text: "Quality must come before profits. Financial success is the natural outcome of doing things right.",
      icon: "badge",
    },
    {
      title: ["Meaningful", "employment"],
      text: "Building a progressive manufacturing business that creates jobs and supports industrial growth.",
      icon: "headset",
    },
  ],
};

export const technology = {
  num: 7,
  title: "Technology",
  image: { img: "", hint: "Shredder / granulator close-up", tone: "steel" } as Pic,
  kicker: ["The right", "technology"],
  body: "Responsible processes and a commitment to resource recovery turn end-of-life tyres into valuable raw materials.",
  text: "Discarded tyres are shredded, the steel and fibre are separated, and the rubber is granulated and ground into powder, crumb and granules of consistent size and quality.",
  feature: "Resource recovery",
  list: [
    "Tyre collection",
    "Primary shredding",
    "Steel separation",
    "Fibre separation",
    "Granulation",
    "Fine grinding",
    "Screening & grading",
    "Quality testing",
  ],
};

export const network = {
  num: 8,
  title: "Industries",
  image: { img: "", hint: "Aerial view of the Halol plant", tone: "dark" } as Pic,
  kicker: ["A circular", "future"],
  body: "By bringing discarded tyres back into the resource cycle, we support industries looking for reliable recycled rubber solutions.",
  closing: "Recycled rubber that gives discarded tyres a new life — in roads, surfaces and products across industries.",
  text: "We aim to reduce waste, promote material recovery and support industries looking for reliable recycled rubber solutions.",
  slides: [
    { img: "", hint: "Panorama — plant yard", tone: "sky" },
    { img: "", hint: "Panorama — processing line", tone: "warm" },
    { img: "", hint: "Panorama — finished material bags", tone: "steel" },
  ] as Pic[],
};

export const partners = {
  num: 9,
  title: "Our partners",
  kicker: "Supporting your success",
  cards: [
    { label: "Raw materials", name: "PARTNER ONE" },
    { label: "Logistics", name: "PARTNER TWO" },
    { label: "Distribution", name: "PARTNER THREE" },
  ],
};

export const footer = {
  contact: "Contact",
  year: 2026,
  privacy: "Privacy policy",
  credit: "Website by arddev",
  note: "TWINTYRE CARBONLOOP. All information presented on this website is for informational purposes only and under no circumstances constitutes a public offer. Product images may differ from the actual products. Specifications are approximate and subject to change.",
};

export const menu = [
  { num: 1, label: "About", target: "#about" },
  { num: 2, label: "Vision", target: "#products" },
  { num: 3, label: "Technology", target: "#technology" },
  { num: 4, label: "Industries", target: "#network" },
];
