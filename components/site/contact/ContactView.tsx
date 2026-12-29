import SplitHeading from '@/components/site/SplitHeading';
import { contact } from '@/lib/site/copy';
import { products } from '@/lib/site/showcase';
import ContactForm from './ContactForm';
import Remembered from './Remembered';

const steps = [
  'You write two lines about the product.',
  'I read it and reply.',
  'If it fits, we scope a first version.',
];

export default function ContactView() {
  const names = Object.fromEntries(products.map((p) => [p.slug, p.name]));

  return (
    <section className="wrap top two" style={{ paddingBottom: 120, gridTemplateColumns: '1fr 1fr' }}>
      <div>
        <SplitHeading
          as="h1"
          className="h1"
          accent="building"
          style={{ fontSize: 'clamp(2.6rem,5.6vw,5rem)' }}
          text="Tell me what you're building."
        />
        <p className="lead" data-r="" style={{ marginTop: 18 }}>
          Tell me about your product, your goals and where you want to go. If it looks like a strong
          fit, we take it forward.
        </p>
        <Remembered names={names} />
        <div className="steps" data-r="">
          {steps.map((step, i) => (
            <div key={step}>
              <span className="mono">0{i + 1}</span>
              {step}
            </div>
          ))}
        </div>
        <p className="mono" data-r="" style={{ marginTop: 20, color: 'var(--ink3)' }}>
          Or write to{' '}
          <a
            href={`mailto:${contact.email}`}
            style={{ color: 'var(--ink)', textDecoration: 'underline', textUnderlineOffset: 4 }}
          >
            {contact.email}
          </a>
        </p>
      </div>
      <ContactForm names={names} />
    </section>
  );
}
