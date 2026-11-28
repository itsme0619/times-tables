import { useEffect, useRef, useState } from 'react';
import { FAILS_TO_LOCK } from '../storage';

const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/**
 * makeFacts: () => [{ text, answer }] — already shuffled into random order
 * isFinal: the subject's Final Test (passing earns a topping instead of a scoop)
 */
export default function Test({ title, makeFacts, seconds, isFinal, failsBefore = 0, onResult, onRetry, onPractice, onExit }) {
  const [facts] = useState(makeFacts);
  const [failsAtStart] = useState(failsBefore); // saving the result changes the prop, so remember it
  const COUNT = facts.length;
  const TEST_SECONDS = seconds;

  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState(() => Array(COUNT).fill(''));
  const [timeLeft, setTimeLeft] = useState(TEST_SECONDS);
  const [result, setResult] = useState(null);
  const [confirmBlank, setConfirmBlank] = useState(false);

  const answersRef = useRef(answers);
  answersRef.current = answers;
  const inputs = useRef([]);
  const submitted = useRef(false);

  useEffect(() => {
    if (!started || result) return;
    const t = setInterval(() => setTimeLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [started, result]);

  useEffect(() => {
    if (started && !result && timeLeft === 0) submit(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  useEffect(() => {
    if (started) inputs.current[0]?.focus();
  }, [started]);

  function submit(timedOut = false) {
    if (submitted.current) return;
    submitted.current = true;
    const a = answersRef.current;
    const rows = facts.map((f, i) => {
      const given = a[i].trim();
      return { ...f, given, correct: given !== '' && Number(given) === f.answer };
    });
    const score = rows.filter((r) => r.correct).length;
    const passed = score === COUNT;
    setResult({ rows, score, passed, timedOut, timeUsed: TEST_SECONDS - timeLeft });
    onResult(passed, score);
  }

  function handleSubmitClick() {
    const blanks = answers.filter((a) => a.trim() === '').length;
    if (blanks > 0 && !confirmBlank) {
      setConfirmBlank(true);
      return;
    }
    submit(false);
  }

  function setAnswer(i, v) {
    const clean = v.replace(/[^0-9]/g, '').slice(0, 3);
    setAnswers((prev) => prev.map((a, j) => (j === i ? clean : a)));
    setConfirmBlank(false);
  }

  function onKeyDown(e, i) {
    if (e.key === 'Enter' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (i < COUNT - 1) inputs.current[i + 1]?.focus();
      else handleSubmitClick();
    } else if (e.key === 'ArrowUp' && i > 0) {
      e.preventDefault();
      inputs.current[i - 1]?.focus();
    }
  }

  if (!started) {
    return (
      <div className="card center-card">
        <div className="big-emoji">⏱️</div>
        <h2>{title} — Test</h2>
        <p className="lead">
          {isFinal ? (
            <>
              <b>{COUNT} facts</b> mixed up from <b>all 12 numbers</b>!<br />
              You have <b>{TEST_SECONDS / 60} minutes</b>. Get <b>every one right</b> to finish this subject and earn a topping!
            </>
          ) : (
            <>
              All 12 facts, mixed up in a surprise order.<br />
              You have <b>{TEST_SECONDS / 60} minutes</b>. You need <b>every one right</b> to earn your scoop!
            </>
          )}
        </p>
        <p className="muted">Tip: press Enter to jump to the next question. (No charts during the test!)</p>
        <div className="row">
          <button className="btn ghost" onClick={onExit}>Not yet</button>
          <button className="btn primary big" onClick={() => setStarted(true)}>Start the clock!</button>
        </div>
      </div>
    );
  }

  const blanks = answers.filter((a) => a.trim() === '').length;

  return (
    <div className="card">
      {!result && (
        <div className={`timer ${timeLeft <= 20 ? 'warn' : ''}`} aria-live="polite">
          ⏱ {fmt(timeLeft)}
        </div>
      )}

      <h2>{title} — Test</h2>

      {result && (
        <div className={`result-banner ${result.passed ? 'pass' : 'fail'}`}>
          {result.passed ? (
            <>
              <div className="big-emoji">🎉🍦🎉</div>
              <h3>Perfect score! {COUNT} / {COUNT}</h3>
              <p>
                {isFinal ? 'You passed the Final Test' : 'You mastered these facts'} in {fmt(result.timeUsed)}!{' '}
                {isFinal ? 'Time to pick your topping!' : 'Time to pick your flavor.'}
              </p>
              <button className="btn primary big" onClick={onExit}>{isFinal ? 'Pick my topping!' : 'Pick my scoop!'}</button>
            </>
          ) : (
            <>
              <h3>{result.score} / {COUNT} {result.timedOut && <span className="muted">(time ran out)</span>}</h3>
              {failsAtStart + 1 >= FAILS_TO_LOCK ? (
                <>
                  <p>
                    So close! That's {FAILS_TO_LOCK} tries in a row, so this test is locked until you do <b>1 {isFinal ? 'mixed practice' : 'practice'} session</b>.
                    Look at the ones you missed below first.
                  </p>
                  <div className="row center-row">
                    <button className="btn primary" onClick={onPractice}>Go practice</button>
                  </div>
                </>
              ) : (
                <>
                  <p>So close! Look at the ones you missed below. You can try again right now, or practice first.</p>
                  <div className="row center-row">
                    <button className="btn ghost" onClick={onPractice}>Practice first</button>
                    <button className="btn primary" onClick={onRetry}>Try again</button>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}

      <div className="test-grid">
        {facts.map((f, i) => {
          const row = result?.rows[i];
          return (
            <label key={i} className={`test-row ${row ? (row.correct ? 'right' : 'wrong') : ''}`}>
              <span className="fact">{f.text} =</span>
              <input
                ref={(el) => (inputs.current[i] = el)}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={answers[i]}
                disabled={!!result}
                onChange={(e) => setAnswer(i, e.target.value)}
                onKeyDown={(e) => onKeyDown(e, i)}
                aria-label={f.text}
              />
              {row && (
                <span className="mark">
                  {row.correct ? '✓' : <>✗ <span className="fix">{f.answer}</span></>}
                </span>
              )}
            </label>
          );
        })}
      </div>

      {!result && (
        <div className="row end">
          {confirmBlank && <span className="warn-text">{blanks} left blank — tap again to submit anyway</span>}
          <button className="btn primary big" onClick={handleSubmitClick}>
            {confirmBlank ? 'Yes, submit' : 'Submit test'}
          </button>
        </div>
      )}
    </div>
  );
}
