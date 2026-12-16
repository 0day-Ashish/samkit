import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Landing from "@/components/landing/Landing";
import { LEGAL_NAME, location } from "@/components/landing/content";

type Props = { params: Promise<{ slug: string }> };

const find = (slug: string) => location.cards.find((c) => c.slug === slug);

// one page per product card, all built ahead of time; any other slug is a 404
export function generateStaticParams() {
  return location.cards.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const card = find((await params).slug);
  if (!card) return {};
  return { title: `${card.title.join(" ")} | ${LEGAL_NAME}`, description: card.page.description };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  if (!find(slug)) notFound();
  return <Landing page="product" product={slug} />;
}
