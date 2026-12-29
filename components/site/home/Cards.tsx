import SplitHeading from '@/components/site/SplitHeading';
import { vars } from '@/components/site/vars';
import { roles } from '@/lib/site/copy';

const shipped = [
  ['Natasha', 'shipped'],
  ['Lexora', 'shipped'],
  ['Punchly', 'in use'],
];

const focus = [
  ['Growth', 0.92],
  ['Retention', 0.7],
  ['Distribution', 0.82],
] as const;

const minis = [
  <div key="shipped" className="mini">
    {shipped.map(([name, state]) => (
      <div key={name} className="mrow">
        <i>✓</i>
        {name}
        <span>{state}</span>
      </div>
    ))}
  </div>,
  <div key="focus" className="mini">
    {focus.map(([name, value]) => (
      <div key={name} className="mbar">
        <span>{name}</span>
        <i style={vars({ '--v': value })} />
      </div>
    ))}
  </div>,
  <div key="swap" className="mini">
    <div className="mswap">
      <s>Deliverables</s>
      <span>→</span>
      <b className="tag">
        <i />
        Outcomes
      </b>
    </div>
  </div>,
];

export default function Cards() {
  return (
    <section className="sec wrap" style={{ paddingTop: 0 }}>
      <div className="head">
        <SplitHeading className="h2" style={{ maxWidth: '14ch' }} text="I ship working systems, not decks." />
        <p className="lead" data-r="">
          Every feature, model and interface is designed around growth, retention and distribution.
        </p>
      </div>
      <div className="tri">
        {roles.map(([name, text], i) => (
          <div
            key={name}
            className="card tcard"
            data-r=""
            data-par={[0, 0.05, 0.1][i]}
            style={vars({ '--d': `${i * 0.1}s` })}
          >
            {minis[i]}
            <div>
              <h3>{name}</h3>
              <p>{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
