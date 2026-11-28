import { useState } from 'react';
import Cone, { MiniScoop } from './Cone';
import FlavorPicker from './FlavorPicker';
import ToppingPicker from './ToppingPicker';
import { coneScoops } from './KidSubjects';
import { SUBJECTS, NUMBERS } from '../subjects';
import { TOPPINGS_BY_ID } from '../toppings';
import {
  TOTAL_LEVELS, FINAL, FINAL_TEST_SECONDS, FINAL_PER_NUMBER, TEST_SECONDS,
  passedSet, lockLeft, failsSoFar, progressMessage, allScoops, isComplete,
} from '../storage';

function TestButton({ locked, earned, earnedText, sub, onClick, label = 'Take the test' }) {
  return (
    <button className="choice test-choice" onClick={onClick} disabled={!!locked || earned}>
      <span className="choice-emoji">{earned ? '✅' : locked ? '🔒' : '⏱️'}</span>
      <span className="choice-title">{label}</span>
      <span className="choice-sub">{earned ? earnedText : locked ? 'Locked — do 1 practice to unlock' : sub}</span>
    </button>
  );
}

export default function SubjectHome({ subjectId, subj, kidName, justAdded, onPractice, onTest, onPickFlavor, onPickTopping, onOpenChart }) {
  const s = SUBJECTS[subjectId];
  const [chosen, setChosen] = useState(null);
  const passed = passedSet(subj);
  const flavorOf = Object.fromEntries(subj.scoops.map((x) => [x.n, x.flavor]));
  const twelve = allScoops(subj);
  const complete = isComplete(subj);
  const finalCount = FINAL_PER_NUMBER * 12;

  const tileStatus = (n) => {
    if (passed.has(n)) return '✓ Earned';
    if (lockLeft(subj, n)) return '🔒 Practice';
    if (failsSoFar(subj, n)) return '↻ Try again';
    return ' ';
  };

  return (
    <div className="kid-home" style={{ '--c': s.color, '--cs': s.shadow }}>
      <div className="cone-wrap">
        <Cone
          className="home-cone"
          scoops={coneScoops(subjectId, subj)}
          next={!twelve && !subj.pending ? '?' : null}
          topping={subj.topping}
          animateLast={justAdded}
        />
        <p className="scoop-count">
          {subj.scoops.length} / {TOTAL_LEVELS} scoops{complete && ` + ${TOPPINGS_BY_ID[subj.topping]?.name}`}
        </p>
        <p className="muted center">({progressMessage(subj, s.name)})</p>
      </div>

      <div className="kid-actions">
        <div className="subject-head">
          <h2>{s.emoji} {s.name}</h2>
          <button className="btn ghost small" onClick={onOpenChart}>📊 Open the chart</button>
        </div>

        {subj.pending ? (
          <FlavorPicker title={`You mastered the ${subj.pending}s in ${s.name.toLowerCase()}, ${kidName}!`} onPick={onPickFlavor} />
        ) : subj.pendingTopping ? (
          <ToppingPicker title={`You passed the ${s.name} Final Test, ${kidName}!`} onPick={onPickTopping} />
        ) : (
          <>
            {complete && (
              <div className="card center-card celebrate">
                <div className="big-emoji">🏆🍦</div>
                <h3>{s.name.toUpperCase()} COMPLETE!</h3>
                <p className="lead">All 12 scoops and the Final Test — go claim your REAL ice cream! You can still practice anything below.</p>
              </div>
            )}

            {/* Final Test */}
            <div className={`final-panel ${twelve ? 'ready' : ''}`}>
              <div className="final-title">
                ⭐ Final Test
                <span className="muted">
                  {twelve
                    ? ` — ${finalCount} mixed facts from all 12 numbers · ${FINAL_TEST_SECONDS / 60} minute · 100% to win a topping`
                    : ` — unlocks when you've earned all 12 scoops (${subj.scoops.length}/12)`}
                </span>
              </div>
              {twelve && (
                <div className="choice-grid">
                  <button className="choice practice-choice" onClick={() => onPractice(FINAL)}>
                    <span className="choice-emoji">🎲</span>
                    <span className="choice-title">Mixed practice</span>
                    <span className="choice-sub">Facts from every number</span>
                  </button>
                  <TestButton
                    label="Take the Final Test"
                    locked={lockLeft(subj, FINAL)}
                    earned={complete}
                    earnedText="Done! You earned your topping 🏆"
                    sub={failsSoFar(subj, FINAL) ? 'Try again — you’ve got this!' : `${finalCount} facts · ${FINAL_TEST_SECONDS / 60} minute`}
                    onClick={() => onTest(FINAL)}
                  />
                </div>
              )}
            </div>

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
                    <span className="tile-status">{tileStatus(n)}</span>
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
                  <TestButton
                    locked={lockLeft(subj, chosen)}
                    earned={passed.has(chosen)}
                    earnedText="You already earned this scoop!"
                    sub={failsSoFar(subj, chosen) ? 'Try again — you’ve got this!' : `12 facts · ${TEST_SECONDS / 60} minutes · 100% to win`}
                    onClick={() => onTest(chosen)}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
