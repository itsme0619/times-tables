import { useEffect, useMemo, useState } from 'react';
import { SUBJECTS, SUBJECT_ORDER, NUMBERS, NUMBER_COLORS, NUMBER_INK, allFacts } from '../subjects';

const DOUBLES_HELP = {
  add: 'Doubles are a number plus itself: 1 + 1, 2 + 2, 3 + 3 …',
  sub: 'Subtraction doubles: take away half and you get the same number back! 2 − 1, 4 − 2, 6 − 3 …',
  mul: 'Doubles here are a number times itself: 1 × 1, 2 × 2, 3 × 3 …',
};

/**
 * Study charts for each subject.
 *  - List view: a colorful card for each number (like a classroom poster), with sort options.
 *  - Chart view: a grid (like a times-table chart).
 * Tap any fact: it lights up pink, and every other fact with the SAME ANSWER lights up yellow.
 */
export default function NumberChart({ initialSubject, onClose }) {
  const [sid, setSid] = useState(initialSubject || 'mul');
  const [view, setView] = useState('list');
  const [sort, setSort] = useState('number'); // number | doubles | same
  const [sel, setSel] = useState(null); // { key, answer, text, n, i }
  const [showDoubles, setShowDoubles] = useState(false);

  const s = SUBJECTS[sid];
  const facts = useMemo(() => allFacts(sid), [sid]);
  const byKey = useMemo(() => Object.fromEntries(facts.map((f) => [f.key, f])), [facts]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function changeSubject(id) {
    setSid(id);
    setSel(null);
  }

  const toggle = (f) => setSel((cur) => (cur?.key === f.key ? null : f));
  const hl = (f) => (!sel ? '' : f.key === sel.key ? 'sel' : f.answer === sel.answer ? 'match' : '');
  const matches = sel ? facts.filter((f) => f.answer === sel.answer && f.key !== sel.key).length : 0;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal chart-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`${s.name} chart`}>
        <div className="chart-top">
          <div className="seg">
            {SUBJECT_ORDER.map((id) => (
              <button key={id} className={sid === id ? 'on' : ''} style={{ '--c': SUBJECTS[id].color }} onClick={() => changeSubject(id)}>
                {SUBJECTS[id].emoji} {SUBJECTS[id].name}
              </button>
            ))}
          </div>
          <button className="btn ghost small" onClick={onClose}>✕ Close</button>
        </div>

        <div className="chart-controls">
          <div className="seg small">
            <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>📋 List view</button>
            <button className={view === 'chart' ? 'on' : ''} onClick={() => setView('chart')}>🔢 Chart view</button>
          </div>

          {view === 'list' ? (
            <div className="seg small">
              <span className="seg-label">Sort:</span>
              <button className={sort === 'number' ? 'on' : ''} onClick={() => setSort('number')}>By number</button>
              <button className={sort === 'doubles' ? 'on' : ''} onClick={() => setSort('doubles')}>Doubles</button>
              <button className={sort === 'same' ? 'on' : ''} onClick={() => setSort('same')}>Same answer</button>
            </div>
          ) : (
            <div className="seg small">
              <button className={showDoubles ? 'on' : ''} onClick={() => setShowDoubles((v) => !v)}>
                {showDoubles ? '✓ ' : ''}Show doubles
              </button>
            </div>
          )}
        </div>

        <div className={`chart-info ${sel ? 'active' : ''}`} aria-live="polite">
          {sel ? (
            <>
              <span className="chip sel">{sel.text} = {sel.answer}</span>{' '}
              {matches > 0 ? (
                <>
                  <b>{sel.answer}</b> shows up <b>{matches}</b> more {matches === 1 ? 'time' : 'times'} — look for the{' '}
                  <span className="chip match">yellow</span> ones!
                </>
              ) : (
                <>That's the only <b>{sel.answer}</b> here.</>
              )}
              <button className="link-btn" onClick={() => setSel(null)}>clear</button>
            </>
          ) : (
            <>👆 Tap any fact to see where else its answer shows up!</>
          )}
        </div>

        <div className="chart-body">
          {view === 'list' ? (
            <ListView sid={sid} facts={facts} sort={sort} hl={hl} toggle={toggle} />
          ) : (
            <GridView sid={sid} byKey={byKey} hl={hl} toggle={toggle} sel={sel} showDoubles={showDoubles} />
          )}
        </div>
      </div>
    </div>
  );
}

function FactLine({ f, hl, toggle }) {
  return (
    <button className={`fact-line ${hl(f)}`} onClick={() => toggle(f)}>
      {f.text} = <b>{f.answer}</b>
    </button>
  );
}

function ListView({ sid, facts, sort, hl, toggle }) {
  if (sort === 'doubles') {
    const doubles = facts.filter((f) => f.n === f.i);
    return (
      <>
        <p className="muted center">{DOUBLES_HELP[sid]}</p>
        <div className="list-card doubles-card" style={{ '--bg': '#ffe8f1', '--ink': '#d43c76' }}>
          <div className="list-head">Doubles</div>
          <div className="doubles-lines">
            {doubles.map((f) => <FactLine key={f.key} f={f} hl={hl} toggle={toggle} />)}
          </div>
        </div>
      </>
    );
  }

  if (sort === 'same') {
    const groups = {};
    facts.forEach((f) => (groups[f.answer] ||= []).push(f));
    const answers = Object.keys(groups).map(Number).filter((a) => groups[a].length > 1).sort((a, b) => a - b);
    return (
      <>
        <p className="muted center">Every fact here shares its answer with at least one other fact.</p>
        <div className="list-cards">
          {answers.map((a, idx) => (
            <div key={a} className="list-card" style={{ '--bg': NUMBER_COLORS[idx % 12], '--ink': NUMBER_INK[idx % 12] }}>
              <div className="list-head">= {a}</div>
              {groups[a].map((f) => <FactLine key={f.key} f={f} hl={hl} toggle={toggle} />)}
            </div>
          ))}
        </div>
      </>
    );
  }

  return (
    <div className="list-cards">
      {NUMBERS.map((n) => (
        <div key={n} className="list-card" style={{ '--bg': NUMBER_COLORS[n - 1], '--ink': NUMBER_INK[n - 1] }}>
          <div className="list-head">{n}</div>
          {facts.filter((f) => f.n === n).map((f) => <FactLine key={f.key} f={f} hl={hl} toggle={toggle} />)}
        </div>
      ))}
    </div>
  );
}

function GridView({ sid, byKey, hl, toggle, sel, showDoubles }) {
  const s = SUBJECTS[sid];

  if (sid === 'sub') {
    // rows: the number taken away (1–12); columns: the starting number (2–24)
    const starts = Array.from({ length: 23 }, (_, k) => k + 2);
    return (
      <>
        <p className="muted center">Find the <b>start</b> number on top, the number you <b>take away</b> on the side — the answer is where they meet.</p>
        <div className="grid-scroll">
          <table className="num-grid sub-grid">
            <thead>
              <tr>
                <th className="corner">−</th>
                {starts.map((st) => (
                  <th key={st} className={sel && sel.n + sel.i === st ? 'hdr-on' : ''}>{st}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {NUMBERS.map((n) => (
                <tr key={n}>
                  <th className={sel && sel.n === n ? 'hdr-on' : ''}>{n}</th>
                  {starts.map((st) => {
                    const i = st - n;
                    if (i < 1 || i > 12) return <td key={st} className="empty" />;
                    const f = byKey[`${n}-${i}`];
                    return (
                      <td key={st} style={{ '--bg': NUMBER_COLORS[(i - 1) % 12] }}>
                        <button className={`cell ${hl(f)} ${showDoubles && n === i ? 'dbl' : ''}`} onClick={() => toggle(f)} aria-label={`${f.text} = ${f.answer}`}>
                          {f.answer}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted center small-note">↑ start number &nbsp;·&nbsp; ← number taken away</p>
      </>
    );
  }

  return (
    <div className="grid-scroll">
      <table className="num-grid">
        <thead>
          <tr>
            <th className="corner">{s.symbol}</th>
            {NUMBERS.map((i) => (
              <th key={i} className={sel && sel.i === i ? 'hdr-on' : ''}>{i}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {NUMBERS.map((n) => (
            <tr key={n}>
              <th className={sel && sel.n === n ? 'hdr-on' : ''}>{n}</th>
              {NUMBERS.map((i) => {
                const f = byKey[`${n}-${i}`];
                return (
                  <td key={i} style={{ '--bg': NUMBER_COLORS[i - 1] }}>
                    <button className={`cell ${hl(f)} ${showDoubles && n === i ? 'dbl' : ''}`} onClick={() => toggle(f)} aria-label={`${f.text} = ${f.answer}`}>
                      {f.answer}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
