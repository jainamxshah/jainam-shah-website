import { Metadata } from 'next';
import { getAllProjects } from '@/lib/projects';
import SplitHeading from '@/components/site/SplitHeading';
import PrototypeCards from '@/components/site/work/PrototypeCards';
import WorkStack from '@/components/site/work/WorkStack';
import { products } from '@/lib/site/showcase';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://jainamshah.studio';

export const metadata: Metadata = {
  title: 'Work | Jainam Shah',
  description: 'Selected projects showcasing AI-powered products built for scale and real-world impact.',
  openGraph: {
    title: 'Work | Jainam Shah',
    description: 'Selected projects showcasing AI-powered products built for scale.',
    type: 'website',
  },
};

export default function WorkPage() {
  const projects = getAllProjects();

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${siteUrl}/work/#webpage`,
    url: `${siteUrl}/work`,
    name: 'Work | Jainam Shah',
    description: 'Selected projects showcasing AI-powered products built for scale and real-world impact.',
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
    },
    about: {
      '@type': 'Person',
      name: 'Jainam Shah',
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: projects.length,
      itemListElement: projects.map((project, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${siteUrl}/work/${project.slug}`,
        name: project.name,
        description: project.shortDescription,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(collectionSchema),
        }}
      />
      <section className="wrap top" style={{ paddingBottom: 110 }}>
        <SplitHeading
          as="h1"
          className="h1"
          style={{ maxWidth: '12ch' }}
          text="Five products, built end to end."
        />
        <p className="lead" data-r="" style={{ marginTop: 20 }}>
          Each one started with a problem people were already paying to live with. I took each from the
          first interview to a product in use.
        </p>
        <WorkStack products={products} />
        <PrototypeCards />
      </section>
    </>
  );
}
