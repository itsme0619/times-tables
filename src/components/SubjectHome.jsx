import { useState } from 'react';
import Cone from './Cone';
import FlavorPicker from './FlavorPicker';
import { coneScoops } from './KidSubjects';
import { MiniScoop } from './Cone';
import { SUBJECTS, NUMBERS } from '../subjects';
import { PRACTICE_AFTER_FAIL, TOTAL_LEVELS, passedSet, lockLeft, progressMessage } from '../storage';

export default function SubjectHome({ subjectId, subj, kidName, justAdded, onPractice, onTest, onPickFlavor, onOpenChart }) {
  const s = SUBJECTS[subjectId];
  const [chosen, setChosen] = useState(null);
  const passed = passedSet(subj);
  const flavorOf = Object.fromEntries(subj.scoops.map((x) => [x.n, x.flavor]));
  const allDone = subj.scoops.length >= TOTAL_LEVELS;

  const locked = chosen ? lockLeft(subj, chosen) : 0;
  const chosenPassed = chosen && passed.has(chosen);

  return (
    <div className="kid-home" style={{ '--c': s.color, '--cs': s.shadow }}>
      <div className="cone-wrap">
        <Cone
          scoops={coneScoops(subjectId, subj)}
          next={!allDone && !subj.pending ? '?' : null}
          cherry={allDone}
          animateLast={justAdded}
          style={{ maxHeight: '70vh' }}
        />
        <p className="scoop-count">{subj.scoops.length} / {TOTAL_LEVELS} scoops</p>
        <p className="muted center">({progressMessage(subj, s.name)})</p>
      </div>

      <div className="kid-actions">
        <div className="subject-head">
          <h2>{s.emoji} {s.name}</h2>
          <button className="btn ghost small" onClick={onOpenChart}>📊 Open the chart</button>
        </div>

        {subj.pending ? (
          <FlavorPicker title={`You mastered the ${subj.pending}s in ${s.name.toLowerCase()}, ${kidName}!`} onPick={onPickFlavor} />
        ) : (
          <>
            {allDone && (
              <div className="card center-card celebrate">
                <div className="big-emoji">🏆🍦🍒</div>
                <h3>ALL 12 {s.name.toUpperCase()} SCOOPS!</h3>
                <p className="lead">Go claim your REAL ice cream! You can still practice any number below.</p>
              </div>
            )}

            <p className="lead">Pick a number to work on — any one you like!</p>
            <div className="number-grid">
              {NUMBERS.map((n) => {
                const isPassed = passed.has(n);
                const lock = lockLeft(subj, n);
                return (
                  <button
                    key={n}
                    className={`num-tile ${isPassed ? 'passed' : ''} ${lock ? 'locked' : ''} ${chosen === n ? 'chosen' : ''}`}
                    onClick={() => setChosen(n)}
                    aria-label={`The ${n}s${isPassed ? ', passed' : ''}${lock ? ', test locked' : ''}`}
                  >
                    {isPassed && <span className="tile-scoop"><MiniScoop flavorId={flavorOf[n]} size={34} /></span>}
                    <span className="num">{n}s</span>
                    <span className="tile-status">{isPassed ? '✓ Earned' : lock ? `🔒 ${PRACTICE_AFTER_FAIL - lock}/${PRACTICE_AFTER_FAIL}` : ' '}</span>
                  </button>
                );
              })}
            </div>

            {chosen && (
              <div className="number-panel">
                <h3>
                  The {chosen}s <span className="muted">({s.fact(chosen, 1).text}, {s.fact(chosen, 2).text} … {s.fact(chosen, 12).text})</span>
                </h3>
                <div className="choice-grid">
                  <button className="choice practice-choice" onClick={() => onPractice(chosen)}>
                    <span className="choice-emoji">🎮</span>
                    <span className="choice-title">Practice</span>
                    <span className="choice-sub">Play Scoop Stacker</span>
                  </button>
                  <button className="choice test-choice" onClick={() => onTest(chosen)} disabled={!!locked || chosenPassed}>
                    <span className="choice-emoji">{chosenPassed ? '✅' : locked ? '🔒' : '⏱️'}</span>
                    <span className="choice-title">Take the test</span>
                    <span className="choice-sub">
                      {chosenPassed
                        ? 'You already earned this scoop!'
                        : locked
                        ? `Practice the ${chosen}s ${locked} more ${locked === 1 ? 'time' : 'times'} to unlock`
                        : '12 facts · 2 minutes · 100% to win'}
                    </span>
                    {!!locked && (
                      <span className="lock-dots">
                        {Array.from({ length: PRACTICE_AFTER_FAIL }, (_, i) => (
                          <span key={i} className={`dot ${i < PRACTICE_AFTER_FAIL - locked ? 'on' : ''}`} />
                        ))}
                      </span>
                    )}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
