import Arenas from '@/components/site/home/Arenas';
import Cards from '@/components/site/home/Cards';
import Closing from '@/components/site/home/Closing';
import Figures from '@/components/site/home/Figures';
import HeroScene from '@/components/site/home/HeroScene';
import LatestNotes from '@/components/site/home/LatestNotes';
import Loop from '@/components/site/home/Loop';
import Say from '@/components/site/Say';
import SplitHeading from '@/components/site/SplitHeading';
import { tools } from '@/lib/site/copy';
import { getNotes } from '@/lib/site/notes';
import { products } from '@/lib/site/showcase';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://jainamshah.studio';

export default function Home() {
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name: 'Jainam Shah',
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/insights?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  const webpageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${siteUrl}/#webpage`,
    url: siteUrl,
    name: 'Jainam Shah | AI Products Built To Win',
    description:
      'I build AI-powered digital products that convert, rank, and scale for ambitious companies. Strategy, execution, and growth that compounds.',
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
    },
    about: {
      '@type': 'Person',
      name: 'Jainam Shah',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([websiteSchema, webpageSchema]),
        }}
      />
      <HeroScene products={products} />
      <section className="sec wrap">
        <Say text="Most AI demos forget you the moment you close the tab. Mine are built the other way round: memory first, then the model, then the interface. This site keeps a small memory of your visit as well. It is the black chip at the top." />
      </section>
      <Cards />
      <Loop />
      <section className="sec wrap two" style={{ gridTemplateColumns: '.85fr 1.3fr' }}>
        <div className="head stick" style={{ position: 'sticky', top: 110 }}>
          <SplitHeading className="h2" text="Five arenas, each with a live product." />
          <p className="lead" data-r="">
            From growth engines to legal and tax tools. Each one is live and in use, not a concept.
          </p>
        </div>
        <Arenas products={products} />
      </section>
      <section className="mq" aria-hidden="true">
        <div className="mq-t" data-dir="1">
          {[...tools, ...tools].map((tool, i) => (
            <span key={i}>{tool}</span>
          ))}
        </div>
      </section>
      <Figures products={products} />
      <section className="slab sec">
        <div
          className="wrap"
          style={{ display: 'grid', justifyItems: 'center', gap: 28, textAlign: 'center' }}
        >
          <Say
            style={{ maxWidth: '19ch' }}
            text="AI doesn't win because it's impressive. It wins because it's embedded in real workflows that make money."
          />
          <p className="lead">I design and engineer products that survive contact with reality.</p>
        </div>
      </section>
      <LatestNotes notes={getNotes().slice(0, 3)} />
      <Closing names={Object.fromEntries(products.map((p) => [p.slug, p.name]))} />
    </>
  );
}
