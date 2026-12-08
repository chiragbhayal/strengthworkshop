import { useCallback, useState } from 'react';
import { SITE, WORKSHOP, FOUNDER, TESTIMONIALS, PROBLEMS, LIFTS, LADDER, OUTCOMES, AUDIENCE, SCHEDULE, INCLUDES, COMBOS, FAQS } from './data.js';
import { useReveal, useOffer, seatLine, formatINR, formatDate, waLink, pad, Faq, Logo, Icon, MobileBar, TopBar, bookable } from './shared.jsx';
import RegisterModal from './RegisterModal.jsx';

const PLATE_SETS = {
  squat: [92, 92, 76],
  bench: [92, 76],
  deadlift: [92, 92, 92, 76],
  snatch: [92, 70],
  cj: [92, 92, 70],
};

/** Loaded barbell; plates slide on every time the lift changes. */
function Barbell({ lift }) {
  const plates = PLATE_SETS[lift];
  const side = (dir) =>
    plates.map((h, i) => {
      const x = dir < 0 ? 132 - i * 22 : 468 + i * 22 - 16;
      return <rect key={`${dir}${i}`} className={'plate p' + (i % 3)} x={x} y={100 - h} width="16" height={h * 2} rx="4" style={{ animationDelay: `${i * 70}ms` }} />;
    });
  return (
    <svg className="barbell" viewBox="0 0 600 200" aria-hidden="true" key={lift}>
      <rect x="20" y="96" width="560" height="8" rx="4" className="bar" />
      <rect x="140" y="84" width="12" height="32" rx="3" className="collar" />
      <rect x="448" y="84" width="12" height="32" rx="3" className="collar" />
      <rect x="200" y="94" width="200" height="12" rx="2" className="knurl" />
      {side(-1)}
      {side(1)}
    </svg>
  );
}

function LiftLab() {
  const [sel, setSel] = useState(0);
  const l = LIFTS[sel];
  return (
    <div className="lab">
      <div className="lab-tabs" role="tablist" aria-label="Lifts">
        {LIFTS.map((x, i) => (
          <button key={x.id} role="tab" aria-selected={i === sel} className={i === sel ? 'on' : ''} onClick={() => setSel(i)}>
            <small>{x.type}</small>
            {x.name}
          </button>
        ))}
      </div>
      <div className="lab-panel" role="tabpanel" key={l.id}>
        <div className="lab-visual">
          <span className="lab-type">{l.type}</span>
          <span className="lab-name">{l.name}</span>
          <Barbell lift={l.id} />
        </div>
        <div className="lab-copy">
          <h3>3 cues we drill</h3>
          <ol>
            {l.cues.map((c, i) => (
              <li key={c} style={{ animationDelay: `${i * 90}ms` }}>
                <b>{i + 1}</b>
                {c}
              </li>
            ))}
          </ol>
          <p className="fault">
            <span>Fault we fix</span>
            {l.fault}
          </p>
        </div>
      </div>
    </div>
  );
}

/** Side view of the load at each ladder step: PVC pipe → empty bar → bar with plates. */
function LoadArt({ level }) {
  const ink = '#3b4428';
  const steel = '#9aa190';
  return (
    <svg viewBox="0 0 320 130" className={'load load-' + level}>
      <line x1="8" y1="112" x2="312" y2="112" className="load-floor" />
      {level === 0 && (
        <g className="load-bar">
          <rect x="34" y="66" width="252" height="9" rx="4.5" fill="#fff" stroke={ink} strokeWidth="2" />
          <rect x="34" y="66" width="10" height="9" rx="3" fill="#ffb347" />
          <rect x="276" y="66" width="10" height="9" rx="3" fill="#ffb347" />
        </g>
      )}
      {level > 0 && (
        <g className="load-bar">
          <rect x="70" y="67" width="180" height="7" rx="3.5" fill={steel} />
          <rect x="18" y="64" width="50" height="13" rx="4" fill="#c6cbbd" stroke={ink} strokeWidth="1.5" />
          <rect x="252" y="64" width="50" height="13" rx="4" fill="#c6cbbd" stroke={ink} strokeWidth="1.5" />
          <rect x="64" y="58" width="8" height="25" rx="2" fill="#4c6a07" />
          <rect x="248" y="58" width="8" height="25" rx="2" fill="#4c6a07" />
        </g>
      )}
      {level === 2 && (
        <g className="load-plates">
          <g className="pl-l">
            <rect x="46" y="31" width="16" height="81" rx="4" fill="#99c229" stroke={ink} strokeWidth="1.5" />
            <rect x="30" y="31" width="16" height="81" rx="4" fill="#b7d65a" stroke={ink} strokeWidth="1.5" />
            <rect x="20" y="49" width="10" height="45" rx="3" fill="#4c6a07" />
          </g>
          <g className="pl-r">
            <rect x="258" y="31" width="16" height="81" rx="4" fill="#99c229" stroke={ink} strokeWidth="1.5" />
            <rect x="274" y="31" width="16" height="81" rx="4" fill="#b7d65a" stroke={ink} strokeWidth="1.5" />
            <rect x="290" y="49" width="10" height="45" rx="3" fill="#4c6a07" />
          </g>
        </g>
      )}
    </svg>
  );
}

function SeatMeter({ offer }) {
  return (
    <div className="seat-meter" aria-label={seatLine(offer)}>
      <div className="seat-dots">
        {Array.from({ length: WORKSHOP.seatsTotal }).map((_, i) => (
          <span key={i} className={i < offer.seatsTaken ? 'taken' : ''} />
        ))}
      </div>
      <small>{seatLine(offer)}</small>
    </div>
  );
}

const OUTCOME_ICONS = ['shield', 'spark', 'arrow', 'book', 'users', 'check'];
const BLOCK_ICONS = { Morning: 'spark', Break: 'clock', Afternoon: 'arrow', Wrap: 'cert' };

export default function App() {
  useReveal();
  const offer = useOffer();
  const [open, setOpen] = useState(false);
  const [pkg, setPkg] = useState('single');
  // register() from a button opens the workshop; register('all-4' | 'cupping-peptide' | 'group') preselects a package.
  const register = useCallback((p) => {
    setPkg(typeof p === 'string' ? p : 'single');
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);
  const cta = offer.soldOut ? 'Join the waitlist' : 'Reserve my spot';

  const facts = [
    ['calendar', 'Date', formatDate(offer.batch.date, { weekday: 'short', day: 'numeric', month: 'short' })],
    ['clock', 'Time', WORKSHOP.timeLabel],
    ['spark', 'Duration', `${WORKSHOP.hours} hours`],
    ['pin', 'Venue', SITE.address],
    ['rupee', 'Fee', formatINR(WORKSHOP.price)],
  ];

  return (
    <>
      <TopBar offer={offer} onReserve={register} />
      <header className="nav">
        <div className="wrap nav-in">
          <a href="#top" className="brand" aria-label="FGIIT Fitness Academy home">
            <Logo size={38} />
            <span>
              <b>FGIIT</b>
              <small>Fitness Academy</small>
            </span>
          </a>
          <nav className="nav-links" aria-label="Sections">
            <a href="#lifts">The lifts</a>
            <a href="#learn">Outcomes</a>
            <a href="#day">Schedule</a>
            <a href="#price">Fee</a>
            <a href="#faq">FAQ</a>
          </nav>
          <button className="btn btn-sm" onClick={register}>
            Reserve · {formatINR(offer.price)}
          </button>
        </div>
      </header>

      <main id="top">
        {/* HERO */}
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <p className="pill" data-reveal>
                <i aria-hidden="true" /> Weightlifting &amp; Powerlifting Masterclass
              </p>
              <h1 data-reveal style={{ '--d': 1 }}>
                Lift heavy.
                <br />
                <span className="hl">Lift right.</span>
              </h1>
              <p className="lead" data-reveal style={{ '--d': 2 }}>
                Squat, bench, deadlift, snatch and clean &amp; jerk, coached rep by rep in one full day. Lift better yourself, and learn to teach it to every client.
              </p>
              <div className="cta-row" data-reveal style={{ '--d': 3 }}>
                <button className="btn" onClick={register}>
                  {cta} · {formatINR(offer.price)} <Icon name="arrow" />
                </button>
                <a className="btn btn-ghost" href={waLink()} target="_blank" rel="noreferrer">
                  <Icon name="chat" /> WhatsApp us
                </a>
              </div>
              {offer.early && (
                <p className="hero-eb" data-reveal style={{ '--d': 4 }}>
                  <Icon name="spark" size={16} /> Early bird {formatINR(offer.price)}, save {formatINR(offer.save)} until{' '}
                  {offer.ebEnd.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </p>
              )}
            </div>

            <div className="hero-art" data-reveal style={{ '--d': 2 }}>
              <div className="halo" aria-hidden="true">
                <span className="halo-orbit" />
                <span className="halo-disc" />
                <span className="halo-shine" />
              </div>
              <span className="floor" aria-hidden="true" />
              <img className="lifter" src="./lifter.webp" alt="Powerlifter pulling a heavy deadlift with red bumper plates" width="1200" height="1006" fetchPriority="high" />
            </div>
          </div>

          <div className="wrap">
            <dl className="facts" data-reveal style={{ '--d': 3 }}>
              {facts.map(([ico, k, v]) => (
                <div key={k}>
                  <span className="facts-ico">
                    <Icon name={ico} size={18} />
                  </span>
                  <span>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </span>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* PROBLEM */}
        <section className="section wrap problem">
          <div className="sec-head center" data-reveal>
            <span className="kicker">Why this day</span>
            <h2>
              Most gym-goers lift for years <span className="hl">without anyone</span> fixing their technique.
            </h2>
          </div>
          <div className="problem-grid">
            {PROBLEMS.map((p, i) => (
              <div className="card p-card" key={i} data-reveal style={{ '--d': i }}>
                <span className="num">{pad(i + 1)}</span>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </section>

        {/* LIFTS */}
        <section className="section lift-sec" id="lifts">
          <div className="wrap">
            <div className="sec-head center" data-reveal>
              <span className="kicker">Five lifts · one day</span>
              <h2>Pick a lift. See what we coach.</h2>
            </div>
            <div data-reveal>
              <LiftLab />
            </div>
          </div>
        </section>

        {/* LADDER */}
        <section className="section wrap">
          <div className="sec-head center" data-reveal>
            <span className="kicker">How the Olympic lifts are taught</span>
            <h2>Earn every kilo.</h2>
          </div>
          <ol className="ladder">
            {LADDER.map((s, i) => (
              <li className="card rung" key={s.step} data-reveal style={{ '--d': i }}>
                <div className="rung-art" aria-hidden="true">
                  <LoadArt level={i} />
                </div>
                <div className="rung-top">
                  <span className="rung-step">Step {i + 1}</span>
                  <span className="rung-kg">{s.kg}</span>
                </div>
                <h3>{s.step}</h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
          <p className="ladder-rule" data-reveal>
            <Icon name="check" size={18} /> Move up a step only when the movement holds.
          </p>
        </section>

        {/* OUTCOMES */}
        <section className="section outcomes-sec" id="learn">
          <div className="wrap">
            <div className="sec-head center" data-reveal>
              <span className="kicker">What you walk out with</span>
              <h2>By 5:30 PM, you'll be able to</h2>
            </div>
            <div className="outcomes">
              {OUTCOMES.map((o, i) => (
                <article className="card o-card" key={o.t} data-reveal style={{ '--d': i % 3 }}>
                  <span className="o-ico">
                    <Icon name={OUTCOME_ICONS[i]} size={22} />
                  </span>
                  <h3>{o.t}</h3>
                  <p>{o.d}</p>
                </article>
              ))}
            </div>
            <div className="audience" data-reveal>
              <span className="aud-k">Built for</span>
              <ul>
                {AUDIENCE.map((a) => (
                  <li key={a}>
                    <Icon name="check" size={16} /> {a}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* SCHEDULE */}
        <section className="section wrap" id="day">
          <div className="sched">
            <div className="sec-head" data-reveal>
              <span className="kicker">The day</span>
              <h2>
                Theory in the morning.
                <br />
                <span className="soft">Hands-on all afternoon.</span>
              </h2>
              <p>Small batch of {WORKSHOP.seatsTotal}, so every lifter gets coached, not just watched.</p>
            </div>
            <ol className="timeline" aria-label="Schedule">
              {SCHEDULE.map((s, i) => (
                <li className={'t-row b-' + s.block.toLowerCase()} key={i} data-reveal style={{ '--d': i }}>
                  <span className="t-time">
                    {s.time} <small>{s.ap}</small>
                  </span>
                  <span className="t-dot" aria-hidden="true">
                    <Icon name={BLOCK_ICONS[s.block] || 'spark'} size={14} />
                  </span>
                  <span className="t-body">
                    <b>{s.title}</b>
                    <small>{s.block}</small>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* COACH */}
        <section className="section coach-sec">
          <div className="wrap">
            <div className="coach card" data-reveal>
              <div className="coach-photo">{FOUNDER.photo ? <img src={FOUNDER.photo} alt={FOUNDER.photoAlt || FOUNDER.name} style={{ objectPosition: FOUNDER.photoPos }} loading="lazy" /> : <span aria-hidden="true">GJ</span>}</div>
              <div className="coach-copy">
                <span className="kicker">Learn from FGIIT</span>
                {FOUNDER.quote ? <blockquote>“{FOUNDER.quote}”</blockquote> : <h2>Coached the FGIIT way. Every rep watched.</h2>}
                <p className="coach-name">
                  <b>{FOUNDER.name}</b>
                  <span>{FOUNDER.role}</span>
                </p>
                {FOUNDER.leadTrainer && <p className="coach-lead">Lead coach: {FOUNDER.leadTrainer}</p>}
                {FOUNDER.stats.length > 0 && (
                  <div className="coach-stats">
                    {FOUNDER.stats.map((s) => (
                      <div key={s.label}>
                        <b>{s.value}</b>
                        <small>{s.label}</small>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {TESTIMONIALS.length > 0 && (
          <section className="section wrap">
            <div className="quotes">
              {TESTIMONIALS.map((t, i) => (
                <figure className="card" key={i} data-reveal style={{ '--d': i }}>
                  <blockquote>“{t.quote}”</blockquote>
                  <figcaption>
                    {t.name} · {t.role}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* PRICE */}
        <section className="section wrap price" id="price">
          <div className="price-copy" data-reveal>
            <span className="kicker">Reserve your spot</span>
            <h2>
              One day. One fee.
              <br />
              <span className="soft">Everything included.</span>
            </h2>
            <ul className="includes">
              {INCLUDES.map((x) => (
                <li key={x}>
                  <span>
                    <Icon name="check" size={16} />
                  </span>
                  {x}
                </li>
              ))}
            </ul>
            <div className="deals">
              {COMBOS.map((c) => (
                <div className="deal" key={c.name} {...bookable(() => register(c.id))}>
                  <small>Combo</small>
                  <b>{c.name}</b>
                  <span>
                    {formatINR(c.price)} <s>{formatINR(c.was)}</s>
                  </span>
                </div>
              ))}
              <div className="deal" {...bookable(() => register('group'))}>
                <small>Group</small>
                <b>3 or more lifters</b>
                <span>10% off each</span>
              </div>
            </div>
          </div>

          <div className="price-card" data-reveal style={{ '--d': 1 }}>
            <div className="pc-head">
              <span>{WORKSHOP.short}</span>
              <span>{formatDate(offer.batch.date)}</span>
            </div>
            <div className="pc-body">
              <div className="pc-price">
                <b>{formatINR(offer.price)}</b>
                {offer.early && <s>{formatINR(offer.full)}</s>}
              </div>
              {offer.early ? (
                <div className="clock">
                  <small>Early bird ends in</small>
                  <div>
                    {[
                      ['d', 'Days'],
                      ['h', 'Hrs'],
                      ['m', 'Min'],
                      ['s', 'Sec'],
                    ].map(([k, l]) => (
                      <span key={k}>
                        <b>{pad(offer.cd[k])}</b>
                        <i>{l}</i>
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="pc-note">Early bird has closed for this batch.</p>
              )}
              <SeatMeter offer={offer} />
              <button className="btn btn-block" onClick={register}>
                {cta} <Icon name="arrow" />
              </button>
              <p className="pc-fine">UPI, cards and net banking · Non-refundable</p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="section wrap faq-sec" id="faq">
          <div className="sec-head" data-reveal>
            <span className="kicker">FAQ</span>
            <h2>Questions, answered.</h2>
          </div>
          <div className="faqs" data-reveal>
            {FAQS.map((f, i) => (
              <Faq key={f.q} q={f.q} a={f.a} defaultOpen={i === 0} />
            ))}
          </div>
        </section>

        {/* FINAL */}
        <section className="final-sec">
          <div className="wrap">
            <div className="final" data-reveal>
              <span className="final-ring r1" aria-hidden="true" />
              <span className="final-ring r2" aria-hidden="true" />
              <h2>
                Stop guessing
                <br />
                <span className="soft">under the bar.</span>
              </h2>
              <div className="cta-row">
                <button className="btn" onClick={register}>
                  {cta} · {formatINR(offer.price)} <Icon name="arrow" />
                </button>
                <a className="btn btn-ghost" href={waLink()} target="_blank" rel="noreferrer">
                  <Icon name="chat" /> WhatsApp us
                </a>
              </div>
              <p className="final-note">{seatLine(offer)}</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer wrap">
        <span>
          © {new Date().getFullYear()} {SITE.brand} · <a href={SITE.mapsUrl}>{SITE.address}</a>
          {SITE.phone && <> · {SITE.phone}</>}
        </span>
        <nav aria-label="Legal">
          <a href={SITE.links.terms}>Terms</a>
          <a href={SITE.links.privacy}>Privacy</a>
          <a href={SITE.links.refund}>Refund policy</a>
        </nav>
      </footer>

      <MobileBar offer={offer} onRegister={register} />
      <RegisterModal open={open} onClose={close} offer={offer} initialPackage={pkg} />
    </>
  );
}
