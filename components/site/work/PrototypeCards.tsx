import Link from 'next/link';
import SplitHeading from '@/components/site/SplitHeading';
import { vars } from '@/components/site/vars';
import { inSentence, prototypes } from '@/lib/site/prototypes';
import PrototypeShot from './PrototypeShot';

/** The prototypes, kept apart from the products in use above them. */
export default function PrototypeCards() {
  return (
    <section id="prototypes" className="protos">
      <div className="head">
        <SplitHeading className="h2" text="Prototypes" />
        <p className="lead" data-r="">
          Five working ideas, not products in use. The data is invented; AI, calls, payments and email
          are simulated.
        </p>
      </div>
      <div className="pgrid">
        {prototypes.map((p) => (
          <Link
            key={p.slug}
            className="card pcard"
            data-r=""
            href={`/work/${p.slug}`}
            style={vars({ '--h': p.hue })}
          >
            <div className="pshot">
              <PrototypeShot
                decorative
                name={p.name}
                shot={p.shots[0]}
                sizes="(max-width: 560px) 90vw, (max-width: 860px) 45vw, 540px"
              />
            </div>
            <div className="ptxt">
              <span className="label">Prototype, {inSentence(p.kind)}</span>
              <h3 className="h3">{p.name}</h3>
              <p>{p.line}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
