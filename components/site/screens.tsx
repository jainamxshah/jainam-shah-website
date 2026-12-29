import type { ReactNode } from 'react';
import { vars } from './vars';

// The drawn product screens. All of it is sample data: each window is hidden from
// screen readers and search snippets and labelled "illustrative screen".

const tx = (width: string) => <i className="tx" style={{ width }} />;
const step = (i: number) => vars({ '--i': i });

const wave = [38, 62, 80, 54, 92, 70, 44, 86, 60, 96, 72, 48, 84, 58, 90, 66, 40, 78];

function Natasha() {
  return (
    <div className="g2" style={{ gridTemplateColumns: '1.5fr 1fr', height: '100%' }}>
      <div className="col" style={{ justifyContent: 'flex-end' }}>
        <div className="bb me pop-in" style={step(0)}>
          Book the usual slot with Riya next week.
        </div>
        <div className="bb pop-in" style={step(2)}>
          Done. Tuesday 9:30, since you prefer mornings. Thursday clashes with your Pune flight.
          <span className="used">
            <i />
            used 2 memories
          </span>
        </div>
        <div className="bb me pop-in" style={step(4)}>
          Perfect.
        </div>
        <div className="bb ty pop-in" style={step(6)}>
          <i />
          <i />
          <i />
        </div>
        <div className="composer">
          <div className="wv">
            {wave.map((v, i) => (
              <i key={i} style={vars({ '--v': v, '--i': i })} />
            ))}
          </div>
          <b />
        </div>
      </div>
      <div className="pn col">
        <span className="lb">Memory</span>
        {[
          'Prefers morning calls',
          'Flight to Pune on the 14th',
          'Riya: weekly sync',
          'Investor deck, version 3',
        ].map((m, i) => (
          <div key={m} className="mem pop-in" style={step(i + 1)}>
            <i />
            {m}
          </div>
        ))}
        <div className="mem new pop-in" style={step(7)}>
          <i />
          Riya: Tuesday 9:30
        </div>
        <span className="lb" style={{ marginTop: 'auto' }}>
          1 added just now
        </span>
      </div>
    </div>
  );
}

function Surfgeo() {
  return (
    <>
      <div className="kp">
        {[
          ['AI answer share', '38%', '+11'],
          ['Pages cited', '124', '+29'],
          ['Signups from search', '212', '+64'],
        ].map(([label, value, change], i) => (
          <div key={label} className="pn pop-in" style={step(i)}>
            <span className="lb">{label}</span>
            <span className="big">{value}</span>
            <span className="ch">{change} this month</span>
          </div>
        ))}
      </div>
      <div className="pn">
        <span className="lb">Visibility in AI answers · 8 weeks</span>
        <div className="cw">
          <svg className="chart" viewBox="0 0 300 70" preserveAspectRatio="none">
            <path className="ar" d="M0 62 40 55 80 57 120 43 160 39 200 27 240 20 300 6V70H0Z" />
            <path className="ln" d="M0 62 40 55 80 57 120 43 160 39 200 27 240 20 300 6" />
          </svg>
          <i className="dot" />
        </div>
      </div>
      <div className="pn">
        {(
          [
            ['"best AI contract review tool"', 'cited first', true],
            ['"how to track billable hours"', 'cited', true],
            ['"tax notice help for CAs"', 'not cited yet', false],
          ] as const
        ).map(([query, status, cited], i) => (
          <div key={query} className="rw pop-in" style={step(i + 3)}>
            <span>{query}</span>
            <span className="ch" style={cited ? undefined : { background: '#f2ece6', color: 'var(--ink3)' }}>
              {status}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

function Lexora() {
  return (
    <div className="g2" style={{ gridTemplateColumns: '1.35fr 1fr', height: '100%' }}>
      <div className="pn col" style={{ position: 'relative', overflow: 'hidden' }}>
        <b>Master Services Agreement</b>
        {tx('92%')}
        {tx('78%')}
        {tx('86%')}
        <p className="hl pop-in" style={step(1)}>
          7.3 Liability under this Agreement is unlimited.
        </p>
        {tx('90%')}
        {tx('64%')}
        {tx('82%')}
        {tx('71%')}
        {tx('88%')}
        {tx('58%')}
        {tx('80%')}
        <i className="scan" />
      </div>
      <div className="col">
        <div className="pn pop-in" style={step(1)}>
          <span className="lb">Risk score</span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '.5em' }}>
            <span className="big">72</span>
            <span className="lb">/ 100 · high</span>
          </div>
          <div className="meter">
            <i style={{ width: '72%' }} />
          </div>
        </div>
        <span className="lb">3 clauses flagged</span>
        {[
          ['#d6455d', '7.3 Unlimited liability', 'High · cap it at fees paid'],
          ['#d9920a', '9.1 Auto-renewal', 'Medium · add a notice period'],
          ['#8b909c', '12.4 Governing law', 'Low · confirm jurisdiction'],
        ].map(([color, clause, advice], i) => (
          <div key={clause} className="pn sv pop-in" style={vars({ '--i': i + 2, '--s': color })}>
            <i />
            <div>
              <b>{clause}</b>
              <small>{advice}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Fyntra() {
  return (
    <div className="g2" style={{ gridTemplateColumns: '1fr 1.15fr', height: '100%' }}>
      <div className="pn col">
        <span className="lb">Notice received</span>
        <b style={{ fontSize: '1.25em' }}>Intimation u/s 143(1)</b>
        <div style={{ display: 'flex', gap: '.4em', flexWrap: 'wrap' }}>
          <span className="ch">AY 2024-25</span>
          <span className="ch">Sec 143(1)</span>
        </div>
        <div>
          {[
            ['Issued by', 'CPC'],
            ['Compared with', 'Form 26AS'],
            ['Reply due', 'in 9 days'],
          ].map(([label, value], i) => (
            <div key={label} className="rw pop-in" style={step(i + 1)}>
              <span className="lb">{label}</span>
              <span>{value}</span>
            </div>
          ))}
        </div>
        {tx('90%')}
        {tx('70%')}
        <span className="ch" style={{ marginTop: 'auto' }}>
          Mismatch found
        </span>
      </div>
      <div className="pn col">
        <span className="lb">Action plan</span>
        <div>
          {(
            [
              ['Match the figures against Form 26AS', true, ''],
              ['Draft the response', true, ''],
              ['File before the due date', false, 'due in 9 days'],
              ['Tell the client', false, ''],
            ] as const
          ).map(([task, done, due], i) => (
            <div key={task} className={`ck ${done ? 'done' : 'todo'} pop-in`} style={step(i + 2)}>
              <i>{done ? '✓' : ''}</i>
              <span>{task}</span>
              {due && <span className="ch">{due}</span>}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 'auto' }}>
          <span className="lb">2 of 4 done</span>
          <div className="meter">
            <i style={{ width: '50%' }} />
          </div>
        </div>
      </div>
    </div>
  );
}

// Hours per day as percentages; the flag marks the untracked block.
const week = [
  { day: 'MON', bars: [52, 22] },
  { day: 'TUE', bars: [60, 26] },
  { day: 'WED', bars: [44, 18] },
  { day: 'THU', bars: [50, 14], found: true },
  { day: 'FRI', bars: [38, 20] },
];

function Punchly() {
  return (
    <div className="g2" style={{ gridTemplateColumns: '1.6fr 1fr', height: '100%' }}>
      <div className="pn col">
        <span className="lb">This week</span>
        <div className="wk">
          {week.map(({ day, bars, found }, i) => (
            <div key={day}>
              <small>{day}</small>
              {bars.map((v, j) => (
                <i
                  key={j}
                  className={found && j === 1 ? 'f' : undefined}
                  style={vars({ '--v': v, '--i': i * 2 + j })}
                />
              ))}
            </div>
          ))}
        </div>
        <div>
          {[
            ['Acme redesign', '16.5 h'],
            ['Northwind API', '14.0 h'],
            ['Internal', '7.7 h'],
          ].map(([name, hours], i) => (
            <div key={name} className="rw pop-in" style={step(i + 3)}>
              <span>{name}</span>
              <span className="lb">{hours}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="col">
        <div className="pn col">
          <span className="lb">Running</span>
          <div className="big tick">01:24:07</div>
          <span className="ch on">Acme redesign</span>
        </div>
        <div className="pn">
          <span className="lb">Billable</span>
          <div className="big">38.2 h</div>
        </div>
        <div className="pn col pop-in" style={step(4)}>
          <span className="lb">Found</span>
          <span>1.5 h untracked on Thursday</span>
          <span className="ch">Add to timesheet</span>
        </div>
      </div>
    </div>
  );
}

export const screens: Record<string, { title: string; status: string; body: () => ReactNode }> = {
  natasha: { title: 'Conversation', status: 'listening', body: Natasha },
  surfgeo: { title: 'Overview', status: 'live', body: Surfgeo },
  Lexora: { title: 'Contract review', status: '3 risks', body: Lexora },
  Fyntra: { title: 'Notices', status: '1 open', body: Fyntra },
  punchly: { title: 'Timesheet', status: 'timer running', body: Punchly },
};
