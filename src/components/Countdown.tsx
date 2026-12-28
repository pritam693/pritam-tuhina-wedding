import s from './Countdown.module.css';
import { wedding } from '../content';
import { useCountdown } from '../lib/useCountdown';
import { Reveal } from './Reveal';
const LABELS = ['days', 'hours', 'minutes', 'seconds'];
export function Countdown() {
  const v = useCountdown(wedding.date);
  return (
    <section className={s.count}>
      <Reveal className="wrap">
        <p className={s.lead}>Counting down to the big day</p>
        <div className={s.row}>
          {v.map((n, i) => (
            <div className={s.cell} key={LABELS[i]}>
              {/* keying by value replays the tick animation each time the number changes */}
              <b className={s.num} key={n}>{n}</b><span className={s.lab}>{LABELS[i]}</span>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
