import { useState } from 'react';
import { TOPPINGS } from '../toppings';
import { MiniTopping } from './Cone';

export default function ToppingPicker({ title, onPick }) {
  const [choice, setChoice] = useState(null);
  return (
    <div className="flavor-picker topping-picker">
      <div className="big-emoji">🏆</div>
      <h3>{title} Pick a topping for your ice cream:</h3>
      <div className="flavor-grid">
        {TOPPINGS.map((t) => (
          <button key={t.id} className={`flavor ${choice === t.id ? 'chosen' : ''}`} onClick={() => setChoice(t.id)}>
            <MiniTopping toppingId={t.id} size={78} />
            <span>{t.name}</span>
          </button>
        ))}
      </div>
      <button className="btn primary big" disabled={!choice} onClick={() => onPick(choice)}>
        {choice ? 'Add my topping!' : 'Choose a topping'}
      </button>
    </div>
  );
}
