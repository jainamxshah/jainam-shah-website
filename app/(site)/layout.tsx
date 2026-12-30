import { Geist, Geist_Mono, Playfair_Display } from 'next/font/google';
import Effects from '@/components/site/Effects';
import Footer from '@/components/site/Footer';
import MemoryTracker from '@/components/site/MemoryTracker';
import Nav from '@/components/site/Nav';
import Transitions from '@/components/site/Transitions';
import { getNotes } from '@/lib/site/notes';
import { prototypes } from '@/lib/site/prototypes';
import { accent, products } from '@/lib/site/showcase';
import './site.css';

// No metric fallback: it would draw the arrows Geist lacks in Arial instead of the system font.
const sans = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
  adjustFontFallback: false,
});
const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', preload: false });
const serif = Playfair_Display({
  subsets: ['latin'],
  style: 'italic',
  weight: '500',
  variable: '--font-serif-italic',
});

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`site ${sans.variable} ${mono.variable} ${serif.variable}`}>
      <Nav />
      <main id="main-content">{children}</main>
      <Footer />
      <Effects />
      <Transitions />
      <MemoryTracker
        products={Object.fromEntries(
          [...products, ...prototypes].map((p) => [p.slug, { name: p.name, color: accent(p.hue) }])
        )}
        categories={Object.fromEntries(getNotes().map((n) => [n.slug, n.category]))}
      />
    </div>
  );
}
