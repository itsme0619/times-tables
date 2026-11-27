import { SUBJECTS, SUBJECT_ORDER } from '../subjects';
import { percentDone } from '../storage';

export default function KidPicker({ kids, onPick }) {
  return (
    <div className="picker">
      <h1 className="title">Who's scooping today?</h1>
      <div className="kid-cards">
        {kids.map((k) => {
          const total = SUBJECT_ORDER.reduce((sum, id) => sum + k.progress[id].scoops.length, 0);
          return (
            <button key={k.id} className="kid-card" onClick={() => onPick(k.id)}>
              <span className="kid-emoji">🍦</span>
              <span className="kid-name">{k.name}</span>
              <span className="kid-sub">{total} {total === 1 ? 'scoop' : 'scoops'} earned</span>
              <span className="mini-meters">
                {SUBJECT_ORDER.map((id) => (
                  <span key={id} className="mini-meter" title={SUBJECTS[id].name}>
                    <span className="mm-label">{SUBJECTS[id].symbol}</span>
                    <span className="meter"><span style={{ width: `${percentDone(k.progress[id])}%`, background: SUBJECTS[id].color }} /></span>
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
