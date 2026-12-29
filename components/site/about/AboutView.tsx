import Image from 'next/image';
import Link from 'next/link';
import Say from '@/components/site/Say';
import SplitHeading from '@/components/site/SplitHeading';
import Layers from './Layers';
import RunLine from './RunLine';

const figures = [
  ['5', 'products shipped since 2023'],
  ['500+', 'teams on Punchly'],
  ['50+', 'CA firms on Fyntra'],
  ['12', 'law firms on Lexora'],
];

const sectionGap = 'clamp(96px,14vh,180px)';

export default function AboutView() {
  return (
    <>
      <section className="wrap top">
        <SplitHeading
          as="h1"
          className="h1"
          accent="launch"
          style={{ maxWidth: '15ch' }}
          text="One person for the product, the AI and the launch."
        />
      </section>
      <section className="sec wrap two">
        <Image
          className="portrait"
          data-r=""
          src="/images/Jainam_Photo.jpg"
          alt="Jainam Shah"
          width={640}
          height={800}
          sizes="(max-width: 860px) 100vw, 500px"
          priority
        />
        <div>
          <p className="big" data-r="">
            I&apos;m Jainam, a founder and engineer. Since 2023 I have shipped an assistant with memory,
            a growth engine for search, two tools for legal and tax work, and a time tracker.
          </p>
          <p className="lead" data-r="" style={{ marginTop: 22 }}>
            I work with founders who want one person to own the result, from the first user interview
            to the invoice. Until the product is handed over, I treat it as mine.
          </p>
        </div>
      </section>
      <section className="wrap" style={{ paddingBottom: sectionGap }}>
        <div className="proof" data-r="" style={{ margin: 0 }}>
          {figures.map(([value, label]) => (
            <div key={label} className="card stat">
              <b data-count="">{value}</b>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="sec wrap" style={{ paddingTop: 0 }}>
        <div className="head">
          <SplitHeading
            className="h2"
            style={{ maxWidth: '16ch' }}
            text="Four layers, connected into one system."
          />
          <p className="lead" data-r="">
            Most teams only optimise one layer. I connect all four.
          </p>
        </div>
        <Layers />
      </section>
      <section className="sec wrap" style={{ paddingTop: 0 }}>
        <div className="head">
          <SplitHeading className="h2" style={{ maxWidth: '14ch' }} text="From chaos to momentum." />
          <p className="lead" data-r="">
            What happens when you hire me.
          </p>
        </div>
        <RunLine />
      </section>
      <section className="slab sec" style={{ marginBottom: 'clamp(60px,9vh,110px)' }}>
        <div
          className="wrap"
          style={{ display: 'grid', justifyItems: 'center', gap: 28, textAlign: 'center' }}
        >
          <Say
            style={{ maxWidth: '17ch' }}
            text="Most startups fail because they build things. I help teams build systems."
          />
          <Link className="btn" data-mag="" href="/contact">
            Start a conversation
          </Link>
        </div>
      </section>
    </>
  );
}
