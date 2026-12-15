import type { Metadata } from "next";
import Link from "next/link";
import { contact, LEGAL_NAME } from "@/components/landing/content";

export const metadata: Metadata = {
  title: `Page not found — ${LEGAL_NAME}`,
};

/* ---- the tyre that becomes the "0" ---- */
const f = (n: number) => Number(n.toFixed(2));
const pt = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [f(50 + r * Math.cos(a)), f(50 + r * Math.sin(a))] as const;
};

function Tyre() {
  // slanted grooves cut into the tread (same language as the logo)
  const grooves = Array.from({ length: 30 }, (_, i) => {
    const d = i * 12;
    const [x0, y0] = pt(47, d);
    const [x1, y1] = pt(39.5, d + 7);
    return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#000" strokeWidth="1.8" strokeLinecap="round" />;
  });
  const bolts = Array.from({ length: 5 }, (_, i) => {
    const [x, y] = pt(11, i * 72 - 90);
    return <circle key={i} cx={x} cy={y} r="2" fill="currentColor" />;
  });
  return (
    <svg viewBox="0 0 100 100" className="nf__tyresvg" aria-hidden="true">
      <defs>
        <mask id="nf-tread" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
          <rect width="100" height="100" fill="#fff" />
          {grooves}
        </mask>
      </defs>
      {/* tread + sidewall */}
      <circle cx="50" cy="50" r="38.5" fill="none" stroke="currentColor" strokeWidth="15" mask="url(#nf-tread)" />
      {/* rim */}
      <circle cx="50" cy="50" r="24" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="50" cy="50" r="17" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      {bolts}
      <circle cx="50" cy="50" r="4.5" fill="currentColor" />
    </svg>
  );
}

/* granules shed by the tyre: [dx, dy, size, delay, spin] */
const CRUMBS: [number, number, number, number, number][] = [
  [-90, 40, 9, 0, 140],
  [-150, 20, 6, 0.35, -200],
  [-60, 60, 7, 0.7, 90],
  [-200, 50, 5, 1.05, 260],
  [-120, 70, 8, 1.4, -120],
  [-240, 30, 4, 1.75, 180],
  [-40, 45, 5, 2.1, -80],
  [-170, 65, 6, 2.45, 220],
];

export default function NotFound() {
  return (
    <main className="nf">
      <header className="nf__head">
        <Link href="/" className="nf__brand" aria-label={LEGAL_NAME}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-word-on-dark.png" alt="" width={720} height={159} />
        </Link>
        <a href={`mailto:${contact.email}`} className="nf__link">
          Contact us
        </a>
      </header>

      <div className="nf__stage">
        <p className="nf__kicker">Error 404</p>
        <h1 className="nf__code" aria-label="404">
          <span className="nf__digit" style={{ ["--d" as string]: "0.9s" }}>
            4
          </span>
          <span className="nf__tyre">
            <span className="nf__spin">
              <Tyre />
            </span>
            <span className="nf__crumbs" aria-hidden="true">
              {CRUMBS.map(([x, y, s, d, r], i) => (
                <i
                  key={i}
                  style={{
                    ["--x" as string]: x,
                    ["--y" as string]: y,
                    ["--s" as string]: `${s}%`,
                    ["--cd" as string]: `${2 + d}s`,
                    ["--r" as string]: `${r}deg`,
                  }}
                />
              ))}
            </span>
          </span>
          <span className="nf__digit" style={{ ["--d" as string]: "1.05s" }}>
            4
          </span>
        </h1>
        <div className="nf__road" aria-hidden="true" />

        <div className="nf__copy">
          <h2 className="nf__title">This page went for recycling.</h2>
          <p className="nf__text">
            The page you&rsquo;re looking for doesn&rsquo;t exist or has moved. Everything else is still in one piece.
          </p>
          <div className="nf__actions">
            <Link href="/" className="nf__btn">
              Back to home
            </Link>
            <a href={`mailto:${contact.email}`} className="nf__btn nf__btn--ghost">
              {contact.email}
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
