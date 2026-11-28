import Cone from './Cone';
import { SUBJECTS, SUBJECT_ORDER } from '../subjects';
import { percentDone, progressMessage, TOTAL_LEVELS } from '../storage';

export function coneScoops(subjectId, subj) {
  const s = SUBJECTS[subjectId];
  return subj.scoops.map((x) => ({ flavor: x.flavor, label: s.scoopLabel(x.n) }));
}

export default function KidSubjects({ kid, onChoose, onOpenChart }) {
  return (
    <div className="kid-subjects">
      <h1 className="title">Hi, {kid.name}! What do you want to work on? 👋</h1>
      <div className="subject-cards">
        {SUBJECT_ORDER.map((id) => {
          const s = SUBJECTS[id];
          const subj = kid.progress[id];
          const pct = percentDone(subj);
          return (
            <div key={id} className="subject-card" style={{ '--c': s.color, '--cs': s.shadow }}>
              <button className="subject-main" onClick={() => onChoose(id)}>
                <span className="subject-name">{s.emoji} {s.name}</span>
                <Cone
                  scoops={coneScoops(id, subj)}
                  next={subj.scoops.length < TOTAL_LEVELS && subj.scoops.length > 0 ? '?' : null}
                  topping={subj.topping}
                  style={{ height: 190 }}
                />
                <span className="meter"><span style={{ width: `${pct}%` }} /></span>
                <span className="subject-msg">({progressMessage(subj, s.name)})</span>
                {subj.pending && <span className="pill">🍦 A scoop is waiting for a flavor!</span>}
                {subj.pendingTopping && <span className="pill">🏆 Pick your topping!</span>}
              </button>
              <button className="btn ghost small" onClick={() => onOpenChart(id)}>📊 {s.name} chart</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
