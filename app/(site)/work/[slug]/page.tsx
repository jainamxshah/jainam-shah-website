import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProjectBySlug, getProjectSlugs } from '@/lib/projects';
import CaseView from '@/components/site/work/CaseView';
import PrototypeView from '@/components/site/work/PrototypeView';
import { getPrototype, prototypes, type Prototype } from '@/lib/site/prototypes';
import { getProduct } from '@/lib/site/showcase';

interface Props {
  params: Promise<{ slug: string }>;
}

// What search and share cards say: that it is a prototype, and no outcomes.
const prototypeText = (p: Prototype) =>
  `${p.name} is a prototype with invented data. ${p.summary}`;

function prototypeMetadata(p: Prototype): Metadata {
  const title = `${p.name} - Jainam Shah`;
  const description = prototypeText(p);
  const images = [p.shots[0].src];
  return {
    title: `${p.name} | Jainam Shah`,
    description,
    openGraph: { title, description, images, type: 'article' },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const prototype = getPrototype(slug);
  if (prototype) return prototypeMetadata(prototype);

  const project = getProjectBySlug(slug);

  if (!project) {
    return {
      title: 'Project Not Found | Jainam Shah',
      description: 'The requested project could not be found.',
    };
  }

  return {
    title: `${project.name} | Jainam Shah`,
    description: project.impactSummary,
    openGraph: {
      title: `${project.name} - Jainam Shah`,
      description: project.impactSummary,
      images: [project.heroImageUrl],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.name} - Jainam Shah`,
      description: project.impactSummary,
      images: [project.heroImageUrl],
    },
  };
}

export function generateStaticParams() {
  const slugs = [...getProjectSlugs(), ...prototypes.map((p) => p.slug)];
  return slugs.map((slug) => ({ slug }));
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://jainamshah.studio';

  const prototype = getPrototype(slug);
  if (prototype) {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      '@id': `${siteUrl}/work/${prototype.slug}/#webpage`,
      url: `${siteUrl}/work/${prototype.slug}`,
      name: prototype.name,
      description: prototypeText(prototype),
      image: `${siteUrl}${prototype.shots[0].src}`,
      creator: { '@type': 'Person', name: 'Jainam Shah', url: siteUrl },
      isPartOf: { '@type': 'WebSite', '@id': `${siteUrl}/#website` },
      temporalCoverage: prototype.year,
    };
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <PrototypeView prototype={prototype} />
      </>
    );
  }

  const project = getProjectBySlug(slug);

  const product = getProduct(slug);

  if (!project || !product) {
    notFound();
  }

  const workSchema = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    '@id': `${siteUrl}/work/${project.slug}/#webpage`,
    url: `${siteUrl}/work/${project.slug}`,
    name: project.name,
    description: project.impactSummary || project.shortDescription,
    image: project.heroImageUrl ? `${siteUrl}${project.heroImageUrl}` : undefined,
    creator: {
      '@type': 'Person',
      name: 'Jainam Shah',
      url: siteUrl,
    },
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
    },
    temporalCoverage: project.year,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(workSchema),
        }}
      />
      <CaseView product={product} />
    </>
  );
}
