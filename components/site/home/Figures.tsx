import Link from 'next/link';
import SplitHeading from '@/components/site/SplitHeading';
import { vars } from '@/components/site/vars';
import type { Product } from '@/lib/site/showcase';

const figures = [
  ['punchly', '500+', 'teams track their time on it'],
  ['Fyntra', '50+', 'CA firms run tax notices through it'],
  ['Lexora', '12', 'law firms review contracts with it'],
  ['surfgeo', '400%', 'more AI citations for clients in 90 days'],
];

export default function Figures({ products }: { products: Product[] }) {
  return (
    <section className="sec wrap">
      <div className="head">
        <SplitHeading className="h2" style={{ maxWidth: '15ch' }} text="Shipped, live and counted." />
      </div>
      <div className="proof" data-r="" style={{ marginTop: 0 }}>
        {figures.map(([slug, value, label]) => {
          const product = products.find((p) => p.slug === slug)!;
          return (
            <Link
              key={slug}
              className="card stat"
              href={`/work/${slug}`}
              style={vars({ '--h': product.hue })}
            >
              <span className="tag">
                <i />
                {product.name}
              </span>
              <b data-count="">{value}</b>
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
