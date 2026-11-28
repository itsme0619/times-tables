import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, doc, onSnapshot, setDoc, updateDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import { auth, db, configured } from './firebase';
import {
  newKid, normalizeKid, takeOldLocalKids, clearOldLocalKids, lockLeft, passedSet, isComplete,
  FAILS_TO_LOCK, PRACTICE_AFTER_FAIL, FINAL, FINAL_PER_NUMBER, FINAL_TEST_SECONDS, TEST_SECONDS,
} from './storage';
import { SUBJECTS, SUBJECT_ORDER, numberFacts, finalFacts, mixedFacts } from './subjects';
import Login from './components/Login';
import KidPicker from './components/KidPicker';
import KidSubjects from './components/KidSubjects';
import SubjectHome from './components/SubjectHome';
import Test from './components/Test';
import Practice from './components/Practice';
import Grownups from './components/Grownups';
import NumberChart from './components/NumberChart';

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = still checking
  const [kids, setKids] = useState(null); // null = loading
  const [view, setView] = useState('pick'); // pick | subjects | subject | test | practice | grownups
  const [kidId, setKidId] = useState(null);
  const [subjectId, setSubjectId] = useState(null);
  const [number, setNumber] = useState(null); // 1–12, or FINAL for the Final Test
  const [attempt, setAttempt] = useState(0); // bump to restart a test
  const [chart, setChart] = useState(null); // subject id of the open chart, or null
  const [justAdded, setJustAdded] = useState(false);
  const [error, setError] = useState('');
  const kidsRef = useRef([]);
  kidsRef.current = kids || [];

  // ---- auth ----
  useEffect(() => {
    if (!configured) return;
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setKids(null);
      setKidId(null);
      setView('pick');
    });
  }, []);

  const kidsCol = user ? collection(db, 'families', user.uid, 'kids') : null;

  // ---- live kid list (updates instantly across devices) ----
  useEffect(() => {
    if (!user) return;
    const col = collection(db, 'families', user.uid, 'kids');
    let imported = false;
    return onSnapshot(
      col,
      async (snap) => {
        const list = snap.docs
          .map((d) => normalizeKid({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        if (list.length === 0 && snap.metadata.fromCache) return; // wait for the server before deciding there are no kids

        // One-time import of progress saved by the old device-only version.
        if (!imported && list.length === 0) {
          imported = true;
          const old = takeOldLocalKids();
          if (old.length) {
            const batch = writeBatch(db);
            old.forEach((k) => batch.set(doc(col), k));
            await batch.commit();
            clearOldLocalKids();
            return;
          }
        }

        setKids(list);
        if (list.length === 0) setView('grownups');
      },
      (err) => setError(`Couldn’t load progress: ${err.message}`)
    );
  }, [user]);

  // Start each new screen at the top of the page.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view, subjectId, kidId, attempt]);

  // Never show a chart during a test.
  useEffect(() => {
    if (view === 'test') setChart(null);
  }, [view]);

  const kid = kids?.find((k) => k.id === kidId);
  const subj = kid && subjectId ? kid.progress[subjectId] : null;

  const save = (promise) => promise.catch((err) => setError(`Couldn’t save: ${err.message}`));

  // Update one subject's progress for one kid: fn(currentSubject) => newSubject
  const updateSubject = useCallback(
    (id, sid, fn) => {
      const current = kidsRef.current.find((k) => k.id === id);
      if (!current || !user) return;
      save(updateDoc(doc(db, 'families', user.uid, 'kids', id), { [`progress.${sid}`]: fn(current.progress[sid]) }));
    },
    [user]
  );

  // ---- kid actions ----
  function handleTestResult(passed) {
    const key = String(number);
    updateSubject(kidId, subjectId, (p) => {
      const fails = { ...p.fails };
      const locks = { ...p.locks };
      if (passed) {
        delete fails[key];
        delete locks[key];
        return number === FINAL ? { ...p, fails, locks, pendingTopping: true } : { ...p, fails, locks, pending: number };
      }
      // 1st miss: try again right away. 2nd miss in a row: locked until 1 practice.
      fails[key] = (fails[key] || 0) + 1;
      if (fails[key] >= FAILS_TO_LOCK) {
        locks[key] = PRACTICE_AFTER_FAIL;
        delete fails[key];
      }
      return { ...p, fails, locks };
    });
  }

  const handlePracticeDone = useCallback(() => {
    const n = String(number);
    updateSubject(kidId, subjectId, (p) => {
      const locks = { ...p.locks };
      const fails = { ...p.fails };
      if (locks[n]) {
        locks[n] = locks[n] - 1;
        if (locks[n] <= 0) delete locks[n];
      }
      delete fails[n]; // practicing gives a fresh start
      return { ...p, locks, fails };
    });
  }, [kidId, subjectId, number, updateSubject]);

  function handlePickFlavor(flavor) {
    updateSubject(kidId, subjectId, (p) => {
      if (!p.pending) return p;
      const locks = { ...p.locks };
      delete locks[String(p.pending)];
      const scoops = p.scoops.some((x) => x.n === p.pending) ? p.scoops : [...p.scoops, { n: p.pending, flavor }];
      return { ...p, scoops, locks, pending: null };
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  }

  function handlePickTopping(topping) {
    updateSubject(kidId, subjectId, (p) => {
      const locks = { ...p.locks };
      delete locks[FINAL];
      return { ...p, locks, topping, pendingTopping: false };
    });
  }

  // ---- grown-up actions ----
  const addKid = (name) => save(setDoc(doc(kidsCol), newKid(name)));
  const renameKid = (id, name) => save(updateDoc(doc(kidsCol, id), { name }));
  const resetKid = (id) => save(updateDoc(doc(kidsCol, id), { progress: newKid('').progress }));
  const deleteKid = (id) => save(deleteDoc(doc(kidsCol, id)));
  const unlockAll = (id) => SUBJECT_ORDER.forEach((sid) => updateSubject(id, sid, (p) => ({ ...p, locks: {}, fails: {} })));

  const backToSubject = () => setView(kid && subjectId ? 'subject' : 'pick');
  const openChart = (sid) => setChart(sid || subjectId || 'mul');

  // ---- screens ----
  let body;
  if (!configured) {
    body = (
      <div className="card center-card">
        <div className="big-emoji">🔧</div>
        <h2>Almost ready!</h2>
        <p className="lead">Paste your Firebase config into <code>src/firebase-config.js</code>.</p>
      </div>
    );
  } else if (user === undefined || (user && kids === null)) {
    body = <div className="loading">🍦 Loading…</div>;
  } else if (!user) {
    body = <Login />;
  } else if (view === 'grownups') {
    body = (
      <Grownups
        kids={kids}
        firstRun={kids.length === 0}
        email={user.email}
        onAdd={addKid}
        onRename={renameKid}
        onReset={resetKid}
        onDelete={deleteKid}
        onUnlockAll={unlockAll}
        onSignOut={() => signOut(auth)}
        onDone={() => setView(kid ? 'subjects' : 'pick')}
      />
    );
  } else if (view === 'subjects' && kid) {
    body = <KidSubjects kid={kid} onChoose={(sid) => { setSubjectId(sid); setView('subject'); }} onOpenChart={openChart} />;
  } else if (view === 'subject' && kid && subj) {
    body = (
      <SubjectHome
        key={kid.id + subjectId}
        subjectId={subjectId}
        subj={subj}
        kidName={kid.name}
        justAdded={justAdded}
        onPractice={(n) => { setNumber(n); setView('practice'); }}
        onTest={(n) => { setNumber(n); setView('test'); }}
        onPickFlavor={handlePickFlavor}
        onPickTopping={handlePickTopping}
        onOpenChart={() => openChart(subjectId)}
      />
    );
  } else if (view === 'test' && kid && subj) {
    const isFinal = number === FINAL;
    body = (
      <Test
        key={`${kid.id}-${subjectId}-${number}-${attempt}`}
        title={isFinal ? `${SUBJECTS[subjectId].name} Final Test` : `${SUBJECTS[subjectId].name}: the ${number}s`}
        makeFacts={() => (isFinal ? finalFacts(subjectId, FINAL_PER_NUMBER) : numberFacts(subjectId, number))}
        seconds={isFinal ? FINAL_TEST_SECONDS : TEST_SECONDS}
        isFinal={isFinal}
        failsBefore={subj.fails[String(number)] || 0}
        onResult={handleTestResult}
        onRetry={() => setAttempt((a) => a + 1)}
        onPractice={() => setView('practice')}
        onExit={backToSubject}
      />
    );
  } else if (view === 'practice' && kid && subj) {
    body = (
      <Practice
        key={`${kid.id}-${subjectId}-${number}`}
        title={number === FINAL ? `${SUBJECTS[subjectId].name} · mixed review` : `${SUBJECTS[subjectId].name} · the ${number}s`}
        makeFacts={() => (number === FINAL ? mixedFacts(subjectId) : numberFacts(subjectId, number))}
        status={(number === FINAL ? isComplete(subj) : passedSet(subj).has(number)) ? 'earned' : lockLeft(subj, number)}
        onComplete={handlePracticeDone}
        onExit={backToSubject}
        onOpenChart={() => openChart(subjectId)}
      />
    );
  } else {
    body = <KidPicker kids={kids} onPick={(id) => { setKidId(id); setSubjectId(null); setView('subjects'); }} />;
  }

  const signedIn = configured && user && kids;
  const inTest = view === 'test';

  return (
    <div className="app">
      <header className="topbar">
        <button className="logo" onClick={() => { setKidId(null); setView(kids?.length ? 'pick' : 'grownups'); }}>
          🍦 <span>Math Scoops</span>
        </button>
        {signedIn && !inTest && (
          <div className="topbar-right">
            {kid && (view === 'subject' || view === 'practice') && (
              <button className="btn ghost small" onClick={() => setView('subjects')}>
                ← {kid.name}'s subjects
              </button>
            )}
            {kids.length > 0 && view !== 'grownups' && (
              <button className="btn ghost small" onClick={() => openChart()}>📊 Charts</button>
            )}
            {kid && (
              <button className="btn ghost small" onClick={() => { setKidId(null); setSubjectId(null); setView('pick'); }}>Switch kid</button>
            )}
            {view !== 'grownups' && (
              <button className="btn ghost small" onClick={() => setView('grownups')}>Grown-ups</button>
            )}
          </div>
        )}
      </header>

      {error && (
        <div className="error-bar" onClick={() => setError('')}>
          {error} <span className="muted">(tap to dismiss)</span>
        </div>
      )}

      <main>{body}</main>

      {chart && !inTest && <NumberChart initialSubject={chart} onClose={() => setChart(null)} />}
    </div>
  );
}
