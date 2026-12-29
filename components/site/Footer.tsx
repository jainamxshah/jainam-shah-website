import Link from 'next/link';
import { contact, nav } from '@/lib/site/copy';
import { products } from '@/lib/site/showcase';
import { CopyAddress, Copyright, FooterMemory, ToTop } from './FooterParts';

const elsewhere = [
  ['LinkedIn', contact.linkedin],
  ['GitHub', contact.github],
  ['X', contact.x],
];

export default function Footer() {
  return (
    <footer id="footer" className="slab">
      <div className="wrap fgrid">
        <div>
          <p className="lead">Have a product in mind? Tell me in two lines.</p>
          <a className="mail" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
          <CopyAddress />
        </div>
        <nav aria-label="Pages">
          <span className="label">Pages</span>
          {nav.map(({ href, label }) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <nav aria-label="Products">
          <span className="label">Products</span>
          {products.map((p) => (
            <Link key={p.slug} href={`/work/${p.slug}`}>
              {p.name}
            </Link>
          ))}
        </nav>
        <nav aria-label="Elsewhere">
          <span className="label">Elsewhere</span>
          {elsewhere.map(([label, href]) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          ))}
        </nav>
      </div>
      <div className="wrap">
        <div className="foot mono">
          <Copyright />
          <FooterMemory />
          <ToTop />
        </div>
      </div>
      <div className="mark" id="mark" aria-hidden="true">
        {[...'Jainam Shah'].map((c, i) => (
          <span key={i}>{c === ' ' ? '\u00a0' : c}</span>
        ))}
      </div>
    </footer>
  );
}
