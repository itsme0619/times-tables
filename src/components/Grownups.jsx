import { useState } from 'react';
import { TOTAL_LEVELS } from '../storage';
import { SUBJECTS, SUBJECT_ORDER } from '../subjects';

function lockedList(k) {
  const parts = [];
  for (const id of SUBJECT_ORDER) {
    for (const [n, left] of Object.entries(k.progress[id].locks || {})) {
      if (left > 0) parts.push(`${n === 'final' ? `${SUBJECTS[id].name} Final` : SUBJECTS[id].scoopLabel(Number(n))} (needs practice)`);
    }
  }
  return parts.join(', ');
}

export default function Grownups({ kids, firstRun: firstRunProp, onAdd, onRename, onReset, onDelete, onUnlockAll, onSignOut, email, onDone }) {
  const [firstRun] = useState(firstRunProp); // stay in "welcome" mode until they leave this screen
  const [name, setName] = useState('');
  const [confirm, setConfirm] = useState(null); // { id, action }

  function add(e) {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name.trim());
    setName('');
  }

  return (
    <div className="card grownups">
      <h2>{firstRun ? '🍦 Welcome! Add your kids to get started' : 'Grown-ups'}</h2>
      {firstRun && (
        <p className="muted">
          Kids pick Addition, Subtraction or Multiplication, then any number (the 1s through the 12s). A perfect test
          earns a scoop. Miss any and they can retry right away; a 2nd miss in a row locks that test until they practice once.
          After all 12 scoops, a 1-minute Final Test of mixed facts earns a topping and completes the subject. 12 scoops on a cone = real ice cream!
        </p>
      )}

      <form className="row" onSubmit={add}>
        <input className="text-input" placeholder="Kid's name" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn primary" type="submit">Add kid</button>
      </form>

      {kids.length > 0 && (
        <table className="kid-table">
          <thead>
            <tr><th>Name</th>{SUBJECT_ORDER.map((id) => <th key={id}>{SUBJECTS[id].emoji} {SUBJECTS[id].name}</th>)}<th>Locked tests</th><th /></tr>
          </thead>
          <tbody>
            {kids.map((k) => (
              <tr key={k.id}>
                <td>
                  <input className="text-input slim" defaultValue={k.name} onBlur={(e) => e.target.value.trim() && onRename(k.id, e.target.value.trim())} />
                </td>
                {SUBJECT_ORDER.map((id) => (
                  <td key={id}>{k.progress[id].scoops.length} / {TOTAL_LEVELS}{k.progress[id].topping ? ' ⭐ done' : ''}</td>
                ))}
                <td>{lockedList(k) || <span className="muted">none</span>}</td>
                <td className="actions">
                  {lockedList(k) && (
                    <button className="btn ghost small" onClick={() => onUnlockAll(k.id)}>Unlock tests</button>
                  )}
                  {confirm?.id === k.id ? (
                    <>
                      <button
                        className="btn danger small"
                        onClick={() => {
                          confirm.action === 'reset' ? onReset(k.id) : onDelete(k.id);
                          setConfirm(null);
                        }}
                      >
                        Yes, {confirm.action}
                      </button>
                      <button className="btn ghost small" onClick={() => setConfirm(null)}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <button className="btn ghost small" onClick={() => setConfirm({ id: k.id, action: 'reset' })}>Reset</button>
                      <button className="btn ghost small" onClick={() => setConfirm({ id: k.id, action: 'delete' })}>Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="row end">
        <span className="muted signed-in">Signed in as {email}</span>
        <button className="btn ghost small" onClick={onSignOut}>Sign out</button>
        <button className="btn primary big" disabled={kids.length === 0} onClick={onDone}>
          {firstRun ? "Let's go!" : 'Done'}
        </button>
      </div>
    </div>
  );
}
