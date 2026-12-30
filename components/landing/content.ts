/*
 * ALL editable copy and images live in this file.
 *
 * Images: every `img` field is a path under /public (e.g. "/images/hero.jpg").
 * Leave it as "" to show the styled placeholder. The `hint` text is only
 * shown on the placeholder, so you know which picture goes where.
 */

export type Pic = { img: string; hint: string; tone?: "dark" | "light" | "warm" | "sky" | "steel" };

export const BRAND = "TWINTYRE CARBONLOOP";
export const LEGAL_NAME = "TWINTYRE CARBONLOOP";

export const contact = {
  address: ["722+723/3 GIDC Halol New II,", "Maswad, Halol, Panchmahal,", "Gujarat 389350, India"],
  mapUrl: "https://maps.app.goo.gl/9PHgzx9V72AE5Hd58",
  // the same pin (22.5725603, 73.5148514) as a Google Maps embed, for the footer's map
  mapEmbed: "https://www.google.com/maps?q=22.5725603,73.5148514&z=15&output=embed",
  mapTitle: "Map: the TWINTYRE CARBONLOOP plant in Halol",
  directions: "Get directions",
  email: "info@twintyre.com",
  people: [
    { name: "Samkit Jain", phone: "+91 76240 71955", tel: "+917624071955" },
    { name: "Yash Jain", phone: "+91 95589 16102", tel: "+919558916102" },
  ],
  // the round call button fixed in the bottom-right corner of every page
  call: { label: "Interested? Call Us", phone: "+91 70463 23030", tel: "+917046323030" },
};

export const nav = {
  contact: "Contact us",
  sections: "Sections",
  // the header's tabs, in page order: homepage sections ("/#id") and the site's own pages
  tabs: [
    { label: "About us", target: "/about" },
    { label: "Founders", target: "/#founders" },
    { label: "Vision", target: "/#vision" },
    { label: "FAQ", target: "/#faq" },
  ],
};

export const preloader: Pic = {
  img: "",
  hint: "Preloader background: dark 3D render of stacked / shredded tyres",
  tone: "dark",
};

export const hero = {
  // stand-in (AI-generated) until the client sends a photo of the Halol plant
  image: { img: "/images/hero-plant.webp", hint: "Hero: Halol plant exterior at dusk, tall (portrait crop works best)", tone: "sky" } as Pic,
  tagline: ["Giving tyres a new life.", "Powering a circular future."],
  info: "Tyre recycling manufacturer based in Halol, India. Turning end-of-life tyres into valuable raw materials.",
  // on the white band, to the right of the logo
  note: ["Tyre recycling manufacturer based in Halol, India, turning end of life TBR tyres into", "Powder | Granule | Chips | Steel"],
};

/* the founders' message, in a white box after the products */
export const founders = {
  num: 3,
  title: "Founders",
  label: ["A word from", "the founders"],
  // short quote, drawn from the founders' own lines elsewhere on the site: to be approved by them
  text: "Every tyre we take in should become a raw material for another industry. We put quality before profits: when you do things right, success follows.",
  // drop the photos in public/images and put their paths in img (portrait crops, about 3:4)
  people: [
    { name: "Samkit Jain", role: "Co-founder", pic: { img: "", hint: "Photo: Samkit Jain", tone: "dark" } as Pic },
    { name: "Yash Jain", role: "Co-founder", pic: { img: "", hint: "Photo: Yash Jain", tone: "dark" } as Pic },
  ],
};

export const idea = {
  num: 1,
  label: ["A new generation of", "sustainable manufacturing."],
  big: "Twintyre Carbonloop is a tyre recycling manufacturing company based in Halol, India. Founded by two brothers, Samkit Jain and Yash Jain, on a shared vision of creating meaningful industrial value while contributing to a more sustainable environment.",
  small:
    "We believe that end-of-life tyres should not simply become waste. With the right technology, responsible processes and a commitment to resource recovery, they can be transformed into valuable raw materials for various industries.",
  images: [
    { img: "", hint: "Close-up: end-of-life tyres", tone: "steel" },
    { img: "", hint: "Close-up: crumb rubber", tone: "dark" },
  ] as Pic[],
};

export const location = {
  num: 2,
  title: "What we make",
  // behind the white box, through the intro and all three product cards
  image: { img: "/images/loc-plant.webp", hint: "Inside the plant by day: the shredding line, rubber piles and bulk bags", tone: "sky" } as Pic,
  kicker: ["From discarded tyres", "to recycled rubber"],
  body: "Our focus is on processing discarded tyres into different forms of recycled rubber: dependable raw materials for industries looking for reliable recycled rubber solutions.",
  // specs: the sizes are typical ranges for these materials, placeholders until the client confirms its own grades.
  // the uses' and steps' photos are real stock photos (pexels.com/photo/ 15501907, 949131, 8032755, 4575148,
  // 11685816, 32900156, 18526556, 38192851, 4464720, 38448743, 15059762); a step without one shows the product
  // `page` is each product's own page (/products/<slug>): draft copy built from the client's lines
  // elsewhere on the site, to be approved by them
  cards: [
    {
      title: ["Rubber", "powder"],
      text: "Finely ground recycled rubber for compounding and new rubber products.",
      specs: [
        { label: "Size", value: "30–80 mesh" },
        { label: "Used for", value: "Compounding, moulded products, mats and new rubber goods" },
      ],
      image: { img: "", hint: "Rubber powder close-up", tone: "dark" } as Pic,
      icon: "stack",
      product: "/products/rubber-powder.webp",
      slug: "rubber-powder",
      page: {
        description: "Rubber powder (30–80 mesh) ground from end-of-life tyres in Halol, Gujarat, for compounding, moulded products, mats and new rubber goods.",
        statement: "Fine, consistent rubber powder that goes back into new rubber products.",
        intro:
          "Our rubber powder is ground from end-of-life tyres once the steel and fibre have been taken out. Screened to a fine, even size, it blends into new compounds and moulded goods as a recycled raw material.",
        specs: [
          { label: "Form", value: "Fine powder" },
          { label: "Source", value: "End-of-life tyres" },
          { label: "Steel and fibre", value: "Separated out" },
        ],
        uses: [
          { title: "Rubber compounding", img: "/images/products/compounding.webp", text: "Blended into new rubber compounds as a recycled raw material alongside virgin rubber." },
          { title: "Moulded products", img: "/images/products/moulded.webp", text: "Pressed and bonded into moulded parts, pads and profiles." },
          { title: "Mats and rubber goods", img: "/images/products/mats.webp", text: "A base material for mats, sheets and other everyday rubber goods." },
        ],
        steps: [
          { title: "Shredding", img: "/images/products/step-tyres.webp", result: "Rubber chips", text: "End-of-life tyres are shredded into chips." },
          { title: "Separation", img: "/images/products/step-steel.webp", result: "Steel and fibre out", text: "The steel and fibre are separated from the rubber." },
          { title: "Fine grinding", img: "", result: "30–80 mesh powder", text: "The rubber is ground and screened to 30–80 mesh." },
        ],
      },
    },
    {
      title: ["Crumb", "rubber"],
      text: "Graded crumb rubber recovered from end-of-life tyres.",
      specs: [
        { label: "Size", value: "3–8 mm, irregular" },
        { label: "Used for", value: "Road construction and rubber-modified bitumen" },
      ],
      image: { img: "", hint: "Crumb rubber close-up", tone: "steel" } as Pic,
      icon: "rollers",
      product: "/products/crumb-rubber.webp",
      slug: "crumb-rubber",
      page: {
        description: "Crumb rubber (3–8 mm) recovered from end-of-life tyres in Halol, Gujarat, for road construction and rubber-modified bitumen.",
        statement: "Graded crumb rubber for roads and rubber-modified bitumen.",
        intro:
          "Our crumb rubber is granulated from end-of-life tyres after the steel and fibre have been removed, then graded by size. It gives road builders and bitumen producers a dependable recycled raw material.",
        specs: [
          { label: "Form", value: "Irregular crumb" },
          { label: "Source", value: "End-of-life tyres" },
          { label: "Steel and fibre", value: "Separated out" },
        ],
        uses: [
          { title: "Rubber-modified bitumen", img: "/images/products/bitumen.webp", text: "Blended into bitumen to make crumb-rubber-modified binders for road surfacing." },
          { title: "Road construction", img: "/images/products/roads.webp", text: "A recycled raw material for road building projects." },
          { title: "Further processing", img: "/images/products/processing.webp", text: "A feedstock for grinding into finer granules and powder." },
        ],
        steps: [
          { title: "Shredding", img: "/images/products/step-tyres.webp", result: "Rubber chips", text: "End-of-life tyres are shredded into chips." },
          { title: "Separation", img: "/images/products/step-steel.webp", result: "Steel and fibre out", text: "The steel and fibre are separated from the rubber." },
          { title: "Granulating", img: "", result: "3–8 mm crumb", text: "The rubber is granulated and graded to 3–8 mm." },
        ],
      },
    },
    {
      title: ["Rubber", "granules"],
      text: "Clean, sized granules for surfaces, flooring and moulded products.",
      specs: [
        { label: "Size", value: "1–3 mm, uniform" },
        { label: "Used for", value: "Sports surfaces, playgrounds and safety flooring" },
      ],
      image: { img: "", hint: "Rubber granules close-up", tone: "warm" } as Pic,
      icon: "tyre",
      product: "/products/rubber-granules.webp",
      slug: "rubber-granules",
      page: {
        description: "Rubber granules (1–3 mm) made from end-of-life tyres in Halol, Gujarat, for sports surfaces, playgrounds and safety flooring.",
        statement: "Clean, uniform granules for surfaces people play, train and work on.",
        intro:
          "Our rubber granules are cut from end-of-life tyres once the steel and fibre are out, then screened to a uniform size. Clean and consistent, they bind well into surfaces and moulded flooring.",
        specs: [
          { label: "Form", value: "Uniform granules" },
          { label: "Source", value: "End-of-life tyres" },
          { label: "Steel and fibre", value: "Separated out" },
        ],
        uses: [
          { title: "Sports surfaces", img: "/images/products/sports.webp", text: "Infill and base layers for sports fields and running tracks." },
          { title: "Playgrounds", img: "/images/products/playground.webp", text: "Bound into soft, shock-absorbing surfaces for play areas." },
          { title: "Safety flooring", img: "/images/products/flooring.webp", text: "Pressed into tiles and rolls for gyms, walkways and work areas." },
        ],
        steps: [
          { title: "Shredding", img: "/images/products/step-tyres.webp", result: "Rubber chips", text: "End-of-life tyres are shredded into chips." },
          { title: "Separation", img: "/images/products/step-steel.webp", result: "Steel and fibre out", text: "The steel and fibre are separated from the rubber." },
          { title: "Granulating and screening", img: "", result: "1–3 mm granules", text: "The rubber is granulated and screened to a uniform 1–3 mm." },
        ],
      },
    },
  ],
};

export const closer = {
  // behind the white box, through both its texts (closer, then vision)
  image: { img: "/images/closer-plant.webp", hint: "Tyre recycling plant by day: the plant building, shredder and conveyor, stacked tyres in the yard", tone: "steel" } as Pic,
  label: ["Bringing discarded tyres", "back into the resource cycle"],
  lead: "Waste is a resource.",
  text: "We aim to reduce waste, promote material recovery and support industries looking for reliable recycled rubber solutions.",
};

/* questions and answers, after the vision box. Draft answers, built only from what the site
   already says (products, sizes, uses, process, address, contacts): to be approved by the client */
export const faq = {
  num: 5,
  title: "FAQ",
  label: ["Questions,", "answered"],
  more: ["Can't find", "your answer?"],
  cta: "Contact us",
  items: [
    {
      q: "What do you make?",
      a: "Three forms of recycled rubber: rubber powder (30–80 mesh), crumb rubber (3–8 mm) and rubber granules (1–3 mm). Each has its own page with its specifications and uses.",
    },
    {
      q: "What are your products made from?",
      a: "End-of-life tyres. They are shredded, the steel and fibre are separated out, and the rubber is granulated and ground to size.",
    },
    {
      q: "Which industries use them?",
      a: "Rubber powder goes into compounding, moulded products, mats and new rubber goods. Crumb rubber is used in road construction and rubber-modified bitumen. Granules go into sports surfaces, playgrounds and safety flooring.",
    },
    {
      q: "Can I ask for a particular size?",
      a: "The sizes on this site are our typical ranges. Tell us what your process needs and we will talk it through with you.",
    },
    {
      q: "Where is your plant?",
      a: "In GIDC Halol, Panchmahal, Gujarat. The full address and a map are at the bottom of this page.",
    },
    {
      q: "How do I get a quote?",
      a: "Send us a message with the contact form, write to info@twintyre.com or call +91 70463 23030. Tell us the product, the size and the quantity you need.",
    },
  ],
};

export const plan = {
  num: 1,
  label: "Our Halol facility",
  title: ["Built for", "the future"],
  // real stock photo (pexels.com/photo/29274554) until the client sends one of the Halol plant
  model: { img: "/images/tyre-yard.webp", hint: "Halol plant exterior by day (landscape, 16:9)", tone: "light" } as Pic,
  button: "See the facility",
};

export const products = {
  num: 4,
  title: "Vision",
  image: { img: "", hint: "Founders at the plant / stacked tyres", tone: "sky" } as Pic,
  kicker: ["Two brothers. One vision.", "A shared commitment to the future."],
  body: "Twintyre Carbonloop was founded with a common ambition: to build a progressive manufacturing business in the field of tyre recycling.",
};

export const rnd = {
  num: 1,
  title: "Values",
  // this page's photos are real stock photos (pexels.com/photo/33369528, 29224608, 5878442, 32900156,
  // 2760241) until the client sends its own
  image: { img: "/images/values-plant.webp", hint: "Clean plant interior", tone: "light" } as Pic,
  kicker: ["Quality must come", "before profits"],
  body: "We see financial success not as the primary objective, but as a natural outcome of doing things right.",
  // shown only where the 3D raw materials cannot run (no WebGL)
  objectsFallback: "/products/rubber-granules.webp",
  objectsText: "With the right technology and responsible processes, every discarded tyre becomes a valuable raw material.",
  bigTitle: "Quality before profit",
  bigText: "We have always believed that quality must come before profits.",
  sideImage: { img: "/images/about-work.webp", hint: "Founders / team at work", tone: "warm" } as Pic,
  sideText:
    "Our true ambition goes beyond building a successful business. It is to create meaningful employment, contribute to industrial growth and to the economy.",
  numbers: [
    { label: ["Forms of", "recycled rubber"], value: "3" },
    { label: ["Founding", "brothers"], value: "2" },
    { label: ["Shared", "vision"], value: "1" },
  ],
  gallery: [
    { img: "/images/gallery-plant.webp", hint: "Gallery: plant", tone: "light" },
    { img: "/images/gallery-machinery.webp", hint: "Gallery: machinery", tone: "steel" },
    { img: "/images/gallery-worker.webp", hint: "Gallery: team", tone: "warm" },
  ] as Pic[],
};

export const comfort = {
  lead: "Turning an environmental challenge into an industrial opportunity.",
  text: " Our true ambition goes beyond building a successful business. It is to create meaningful employment, contribute to industrial growth and strengthen the economy.",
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
  num: 2,
  title: "Technology",
  // real stock photo (pexels.com/photo/28752154)
  image: { img: "/images/tech-gears.webp", hint: "Shredder / granulator close-up", tone: "steel" } as Pic,
  kicker: ["The right", "technology"],
  body: "Responsible processes and a commitment to resource recovery turn end-of-life tyres into valuable raw materials.",
  text: "Discarded tyres are shredded, the steel and fibre are separated, and the rubber is granulated and ground into powder, crumb and granules of consistent size and quality.",
  // swipeable card next to the process list
  slides: [
    // stand-ins (AI-generated) until the client sends photos of its own plant
    { caption: "Resource recovery", image: { img: "/images/tech-yard.webp", hint: "Panorama: plant yard", tone: "sky" } as Pic },
    { caption: "Processing line", image: { img: "/images/tech-line.webp", hint: "Panorama: processing line", tone: "warm" } as Pic },
    { caption: "Finished material", image: { img: "/images/tech-bags.webp", hint: "Panorama: finished material bags", tone: "steel" } as Pic },
  ],
};

/* labels on the product pages (/products/<slug>); the products themselves are location.cards */
export const productPage = {
  kicker: "Products",
  quote: "Request a quote",
  all: "All products",
  view: "View product",
  overview: "Overview",
  specs: "Specifications",
  uses: "Applications",
  steps: "How it's made",
  process: "See our technology",
  more: "Other products",
};

/* opening blocks of the inner pages */
export const pages = {
  about: {
    kicker: "About us",
    title: ["Two brothers.", "One vision."],
    text: "Founded in Halol by Samkit Jain and Yash Jain, Twintyre Carbonloop is built on a simple belief: quality must come before profits.",
  },
  technology: {
    kicker: "Technology",
    title: ["From tyre", "to raw material"],
    text: "Our Halol facility and the process that turns end-of-life tyres into rubber powder, crumb rubber and granules.",
  },
};

export const footer = {
  headline: ["Looking for", "recycled rubber?"],
  contact: "Let's talk",
  top: "Back to top",
  // column labels; the links come from `menu`, the product cards and `contact`
  explore: "Explore",
  products: "Products",
  visit: "Visit us",
  talk: "Talk to us",
  year: 2026,
  privacy: "Privacy policy",
  credit: "Website by arddev",
  note: "TWINTYRE CARBONLOOP. All information presented on this website is for informational purposes only and under no circumstances constitutes a public offer. Product images may differ from the actual products. Specifications are approximate and subject to change.",
};

// the site's pages ("/#id" would scroll on the homepage)
export const menu = [
  { num: 1, label: "Home", target: "/" },
  { num: 2, label: "About us", target: "/about" },
  { num: 3, label: "Technology", target: "/technology" },
];
