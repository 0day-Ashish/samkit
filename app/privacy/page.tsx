import type { Metadata } from "next";
import Link from "next/link";
import { contact, footer, LEGAL_NAME } from "@/components/landing/content";

export const metadata: Metadata = {
  title: `Privacy policy | ${LEGAL_NAME}`,
  description: `How ${LEGAL_NAME} collects, uses and protects personal data submitted through this website.`,
};

const UPDATED = "3 December 2026";

const sections: { title: string; body: React.ReactNode }[] = [
  {
    title: "Who we are",
    body: (
      <p>
        This website is operated by {LEGAL_NAME} (&ldquo;we&rdquo;, &ldquo;us&rdquo;), a tyre recycling manufacturer at {contact.address.join(" ")}. We
        are the data fiduciary for personal data collected through this website, as defined by India&rsquo;s Digital Personal Data Protection Act,
        2023 (&ldquo;DPDP Act&rdquo;).
      </p>
    ),
  },
  {
    title: "What we collect",
    body: (
      <>
        <p>We only collect what you choose to give us, plus a minimal amount of technical data:</p>
        <ul>
          <li>
            <b>Contact form:</b> your name, phone number and your consent choices.
          </li>
          <li>
            <b>Direct contact:</b> anything you send when you call or email us, such as your name, phone number, email address and the content of
            your message.
          </li>
          <li>
            <b>Technical data:</b> our hosting provider automatically logs standard request data (IP address, browser type, pages requested, time
            of visit) to operate and secure the site.
          </li>
          <li>
            <b>Your cookie choice:</b> we store a single setting in your browser&rsquo;s local storage to remember that you have dismissed the
            cookie notice.
          </li>
        </ul>
        <p>We do not use advertising or analytics cookies, and we do not knowingly collect sensitive personal data.</p>
      </>
    ),
  },
  {
    title: "Why we use it",
    body: (
      <ul>
        <li>To respond to your enquiry and call you back, on the basis of your consent.</li>
        <li>To send you product and company updates, only if you tick the marketing consent box.</li>
        <li>To keep the website secure, prevent misuse and fix technical problems.</li>
        <li>To meet our legal obligations.</li>
      </ul>
    ),
  },
  {
    title: "Sharing",
    body: (
      <p>
        We do not sell or rent your personal data. We share it only with service providers that help us run this website and handle enquiries
        (such as hosting and email providers), under obligations to protect it and to use it only on our instructions, or where we are required to
        by law. Some of these providers may process data outside India.
      </p>
    ),
  },
  {
    title: "Retention",
    body: (
      <p>
        We keep enquiry details only as long as needed to respond to you and maintain our business relationship, and erase them when they are no
        longer needed or when you withdraw consent, unless the law requires us to keep them longer. Server logs are kept for a limited period for
        security purposes.
      </p>
    ),
  },
  {
    title: "Your rights",
    body: (
      <>
        <p>Under the DPDP Act you can:</p>
        <ul>
          <li>ask for a summary of the personal data we hold about you and how we use it;</li>
          <li>ask us to correct, complete, update or erase it;</li>
          <li>withdraw your consent at any time, including for marketing (this does not affect anything done before you withdrew it);</li>
          <li>nominate another person to exercise your rights in case of death or incapacity;</li>
          <li>raise a grievance with us, and, if unresolved, with the Data Protection Board of India.</li>
        </ul>
        <p>
          To exercise any of these rights, email <a href={`mailto:${contact.email}`}>{contact.email}</a>.
        </p>
      </>
    ),
  },
  {
    title: "Security",
    body: (
      <p>
        We use reasonable technical and organisational safeguards to protect personal data, including encrypted (HTTPS) connections. No method of
        transmission over the internet is completely secure, but we will notify you and the authorities of a personal data breach as required by
        law.
      </p>
    ),
  },
  {
    title: "Children",
    body: <p>This website is intended for businesses and adults. We do not knowingly collect personal data from anyone under 18.</p>,
  },
  {
    title: "Links to other sites",
    body: (
      <p>
        The &ldquo;Get directions&rdquo; link opens Google Maps. Google&rsquo;s own privacy policy applies to anything you do there.
      </p>
    ),
  },
  {
    title: "Changes",
    body: <p>We may update this policy from time to time. The date at the top shows when it was last changed.</p>,
  },
  {
    title: "Contact & grievances",
    body: (
      <p>
        {LEGAL_NAME}
        <br />
        {contact.address.join(" ")}
        <br />
        Email: <a href={`mailto:${contact.email}`}>{contact.email}</a>
        <br />
        {contact.people.map((p) => (
          <span key={p.tel}>
            {p.name}: <a href={`tel:${p.tel}`}>{p.phone}</a>
            <br />
          </span>
        ))}
        We aim to respond to grievances within 30 days.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <div className="pp">
      <header className="pp__head t-small">
        <Link href="/" className="pp__brand" aria-label={LEGAL_NAME}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-word-on-dark.png" alt="" width={720} height={159} />
        </Link>
        <Link href="/" className="pp__back">
          Back to site
        </Link>
      </header>
      <main className="pp__panel">
        <h1 className="pp__title">Privacy policy</h1>
        <p className="t-small t-grey pp__date">Last updated: {UPDATED}</p>
        <div className="pp__body">
          {sections.map((s, i) => (
            <section key={s.title} className="pp__sec">
              <h2 className="t-small pp__h">
                <span className="pp__n">{String(i + 1).padStart(2, "0")}</span>
                {s.title}
              </h2>
              <div className="pp__text">{s.body}</div>
            </section>
          ))}
        </div>
      </main>
      <footer className="pp__foot t-small">
        <span>
          © {footer.year}. {LEGAL_NAME}
        </span>
        <Link href="/">Back to site</Link>
      </footer>
    </div>
  );
}
