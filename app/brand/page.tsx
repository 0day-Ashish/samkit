import type { Metadata } from "next";
import Link from "next/link";
import { marks, svgDataUrl, twinLoopVariants } from "@/components/brand/marks";
import { contact, footer, LEGAL_NAME } from "@/components/landing/content";

export const metadata: Metadata = {
  title: `Brand assets — ${LEGAL_NAME}`,
  description: `Logos, colours, typography and imagery for ${LEGAL_NAME}.`,
  robots: { index: false, follow: false },
};

const NAVY = "#070b20";
const WHITE = "#ffffff";
const GREEN = "#3daa4f";

const colours = [
  { name: "Carbon navy", hex: NAVY, rgb: "7 11 32", use: "Primary. Backgrounds, text on light, the logo.", dark: true },
  { name: "Deep navy", hex: "#0d1330", rgb: "13 19 48", use: "Panels and cards on navy.", dark: true },
  { name: "White", hex: WHITE, rgb: "255 255 255", use: "Primary on dark, light panels." },
  { name: "Steel grey", hex: "#8a8d9b", rgb: "138 141 155", use: "Secondary text, labels, captions.", dark: true },
  { name: "Mist", hex: "#c5c7cf", rgb: "197 199 207", use: "Dividers, quiet UI on light." },
  { name: "Loop green", hex: GREEN, rgb: "61 170 79", use: "Accent only, at most 10% of any layout. Sustainability cues.", dark: true },
];

const products = [
  { name: "Rubber powder", file: "/products/rubber-powder.webp" },
  { name: "Crumb rubber", file: "/products/crumb-rubber.webp" },
  { name: "Rubber granules", file: "/products/rubber-granules.webp" },
];

const DRAFT = "/brand/logo-draft.png";

function Svg({ markup, className = "" }: { markup: string; className?: string }) {
  return <span className={`br-svg ${className}`} dangerouslySetInnerHTML={{ __html: markup }} />;
}

function Wordmark({ light = true }: { light?: boolean }) {
  return (
    <span className={`br-word ${light ? "" : "br-word--dark"}`}>
      <b>TWINTYRE</b>
      <i>CARBONLOOP</i>
    </span>
  );
}

function Sec({ n, title, lead, children }: { n: number; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section className="br-sec">
      <div className="br-sec__head">
        <span className="br-sec__n">{String(n).padStart(2, "0")}</span>
        <h2 className="br-sec__t">{title}</h2>
        {lead && <p className="br-sec__lead">{lead}</p>}
      </div>
      {children}
    </section>
  );
}

export default function BrandPage() {
  const RECOMMENDED = "tl-chevron";
  const primary = twinLoopVariants.find((m) => m.id === RECOMMENDED)!;
  return (
    <main className="br">
      <header className="br-head">
        <Link href="/" className="br-head__brand" aria-label={LEGAL_NAME}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-word-on-dark.png" alt="" width={720} height={159} />
        </Link>
        <Link href="/" className="br-head__back">
          ← Back to site
        </Link>
      </header>

      <div className="br-hero">
        <p className="br-kicker">Brand assets</p>
        <h1 className="br-title">{LEGAL_NAME}</h1>
        <p className="br-intro">
          Logos, colours, type and imagery in one place. Use these files as-is: don&rsquo;t redraw, recolour outside the palette, or stretch
          the logo.
        </p>
      </div>

      <Sec n={1} title="Current logo draft" lead="A review of the first draft, and why we propose a simpler mark.">
        <div className="br-draft">
          <div className="br-draft__img">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={DRAFT} alt="First logo draft" />
          </div>
          <div className="br-draft__notes">
            <h3>Keep</h3>
            <ul>
              <li>The infinity &ldquo;OO&rdquo; in LOOP: a smart way to say circular economy.</li>
              <li>Green as a sustainability signal, used as an accent.</li>
              <li>The two-line name: TWINTYRE over CARBONLOOP.</li>
            </ul>
            <h3>Rethink</h3>
            <ul>
              <li>
                The rainbow pinwheel reads as a photo or media app, not industrial recycling. Pinwheel marks are very common, which makes it hard to
                own or trademark.
              </li>
              <li>
                3D gradients and the tyre texture fall apart in one colour. That rules out printing on bags, rubber stamps, embroidery, invoices,
                and the 16px browser icon.
              </li>
              <li>Six-plus colours make every print run more expensive.</li>
              <li>
                The black-italic &ldquo;TWIN&rdquo; next to green &ldquo;TYRE&rdquo; splits the name in an arbitrary place, and mixes two typefaces.
              </li>
              <li>It doesn&rsquo;t match the website&rsquo;s calm navy and white look.</li>
            </ul>
          </div>
        </div>
      </Sec>

      <Sec
        n={2}
        title="New logo concepts"
        lead="Four flat, single-colour marks built from the same idea: a tyre that comes back as raw material. Each is tested on dark, on light and at icon sizes."
      >
        <div className="br-marks">
          {marks.map((m, i) => (
            <article className="br-mark" key={m.id}>
              <div className="br-mark__stage">
                <Svg markup={m.svg(WHITE)} className={m.wide ? "is-wide" : ""} />
              </div>
              <div className="br-mark__row">
                <div className="br-mark__light">
                  <Svg markup={m.svg(NAVY)} />
                </div>
                <div className="br-mark__green">
                  <Svg markup={m.svg(WHITE)} />
                </div>
                <div className="br-mark__sizes" aria-label="Icon sizes">
                  {[48, 32, 16].map((s) => (
                    <span key={s} style={{ width: m.wide ? s * 1.55 : s, height: s }}>
                      <Svg markup={m.svg(WHITE)} />
                    </span>
                  ))}
                </div>
              </div>
              <div className="br-mark__meta">
                <h3>
                  <span>{String.fromCharCode(65 + i)}</span> {m.name}
                </h3>
                <p>{m.idea}</p>
                <div className="br-dl">
                  <a href={svgDataUrl(m.svg(NAVY))} download={`twintyre-${m.id}-navy.svg`}>
                    SVG navy
                  </a>
                  <a href={svgDataUrl(m.svg(WHITE))} download={`twintyre-${m.id}-white.svg`}>
                    SVG white
                  </a>
                  <a href={svgDataUrl(m.svg(GREEN))} download={`twintyre-${m.id}-green.svg`}>
                    SVG green
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </Sec>

      <Sec
        n={3}
        title="Twin Loop — tyre variations"
        lead="Same linked-tyre shape, six tyre treatments: from clean road tread to a full wheel. All stay single-colour, so any of them can print on a bag or a stamp."
      >
        <div className="br-marks">
          {twinLoopVariants.map((m, i) => (
            <article className="br-mark" key={m.id}>
              <div className="br-mark__stage br-mark__stage--light">
                {m.id === RECOMMENDED && <span className="br-tag">Recommended</span>}
                <div className="br-vlock">
                  <Svg markup={m.svg(NAVY)} className="br-vlock__mark is-wide" />
                  <Wordmark light={false} />
                </div>
              </div>
              <div className="br-mark__row">
                <div className="br-mark__dark">
                  <Svg markup={m.svg(WHITE)} className="is-wide" />
                </div>
                <div className="br-mark__green">
                  <Svg markup={m.svg(WHITE)} className="is-wide" />
                </div>
                <div className="br-mark__sizes" aria-label="Icon sizes">
                  {[48, 32, 16].map((sz) => (
                    <span key={sz} style={{ width: sz * 1.55, height: sz }}>
                      <Svg markup={m.svg(WHITE)} />
                    </span>
                  ))}
                </div>
              </div>
              <div className="br-mark__meta">
                <h3>
                  <span>A{i + 1}</span> {m.name}
                </h3>
                <p>{m.idea}</p>
                <div className="br-dl">
                  <a href={svgDataUrl(m.svg(NAVY))} download={`twintyre-${m.id}-navy.svg`}>
                    SVG navy
                  </a>
                  <a href={svgDataUrl(m.svg(WHITE))} download={`twintyre-${m.id}-white.svg`}>
                    SVG white
                  </a>
                  <a href={svgDataUrl(m.svg(GREEN))} download={`twintyre-${m.id}-green.svg`}>
                    SVG green
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </Sec>

      <Sec n={4} title="Lockups" lead={`Recommended mark (Twin Loop, ${primary.name.toLowerCase()} tread) with the wordmark. Leave clear space of at least one tyre-width around it.`}>
        <div className="br-locks">
          <div className="br-lock br-lock--dark">
            <Svg markup={primary.svg(WHITE)} className="br-lock__mark is-wide" />
            <Wordmark />
          </div>
          <div className="br-lock br-lock--light">
            <Svg markup={primary.svg(NAVY)} className="br-lock__mark is-wide" />
            <Wordmark light={false} />
          </div>
          <div className="br-lock br-lock--dark br-lock--stack">
            <Svg markup={primary.svg(GREEN)} className="br-lock__mark is-wide" />
            <Wordmark />
          </div>
          <div className="br-lock br-lock--green br-lock--stack">
            <Svg markup={primary.svg(WHITE)} className="br-lock__mark is-wide" />
            <Wordmark />
          </div>
        </div>
        <ul className="br-rules">
          <li>Use one colour per logo: navy, white or Loop green. No gradients, shadows or outlines.</li>
          <li>Minimum size: 24px tall on screen, 8mm in print. Below that, use the mark without the wordmark.</li>
          <li>Never rotate, stretch, or place it on a busy photo without a navy panel behind it.</li>
        </ul>
      </Sec>

      <Sec n={5} title="Colour" lead="Navy and white carry the brand. Green is a seasoning, not the dish.">
        <div className="br-colours">
          {colours.map((c) => (
            <div className={`br-col ${c.dark ? "is-dark" : ""}`} key={c.hex} style={{ background: c.hex }}>
              <b>{c.name}</b>
              <span>{c.hex.toUpperCase()}</span>
              <span>RGB {c.rgb}</span>
              <p>{c.use}</p>
            </div>
          ))}
        </div>
      </Sec>

      <Sec n={6} title="Typography" lead="One family, Albert Sans, in three weights. Headlines light, labels uppercase and tracked.">
        <div className="br-type">
          <p className="br-type__big">Giving tyres a new life.</p>
          <div className="br-type__grid">
            <div>
              <span className="br-type__lbl">Light 300 · Headlines</span>
              <p style={{ fontWeight: 300, fontSize: 34 }}>Waste is a resource.</p>
            </div>
            <div>
              <span className="br-type__lbl">Regular 400 · Body</span>
              <p style={{ fontWeight: 400, fontSize: 17 }}>
                We turn end-of-life tyres into rubber powder, crumb rubber and granules for the industries of tomorrow.
              </p>
            </div>
            <div>
              <span className="br-type__lbl">Medium 500 · Labels</span>
              <p style={{ fontWeight: 500, fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase" }}>From discarded tyres to recycled rubber</p>
            </div>
          </div>
          <p className="br-note">
            Free on Google Fonts. The site was drawn for TT Norms Pro; if you license it, it can replace Albert Sans everywhere.
          </p>
        </div>
      </Sec>

      <Sec n={7} title="Product imagery" lead="Cut-out product shots on transparent background. Place them on navy or white, never on a photo.">
        <div className="br-prods">
          {products.map((p) => (
            <figure className="br-prod" key={p.file}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.file} alt={p.name} />
              <figcaption>
                {p.name}
                <a href={p.file} download>
                  Download
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      </Sec>

      <Sec n={8} title="Voice" lead="Plain, confident, industrial. Short sentences. Facts over adjectives.">
        <div className="br-voice">
          <p>&ldquo;Giving tyres a new life.&rdquo;</p>
          <p>&ldquo;Waste is a resource.&rdquo;</p>
          <p>&ldquo;Bringing discarded tyres back into the resource cycle.&rdquo;</p>
        </div>
      </Sec>

      <Sec n={9} title="Company details">
        <dl className="br-facts">
          <dt>Legal name</dt>
          <dd>{LEGAL_NAME}</dd>
          <dt>Short name</dt>
          <dd>Twintyre</dd>
          <dt>Address</dt>
          <dd>{contact.address.join(" ")}</dd>
          <dt>Email</dt>
          <dd>{contact.email}</dd>
          <dt>Phone</dt>
          <dd>{contact.people.map((p) => `${p.name} ${p.phone}`).join(" · ")}</dd>
        </dl>
      </Sec>

      <footer className="br-foot">
        © {footer.year}. {LEGAL_NAME}
      </footer>
    </main>
  );
}
