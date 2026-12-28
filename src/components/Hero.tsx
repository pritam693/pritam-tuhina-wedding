import s from './Hero.module.css';
import { couple, hero, wedding } from '../content';
import { velvet } from '../lib/velvet';
export function Hero() {
  const words = [couple.partner1, '&', couple.partner2];
  return (
    <header className={s.hero} id="top" style={velvet(0.45)}>
      <div>
        <div className={`bn ${s.bless}`}>{couple.blessingBn}</div>
        <h1 className={s.title}>
          {words.map((w, i) => (
            <span key={i} className={w === '&' ? s.amp : undefined} style={{ animationDelay: `${0.2 + i * 0.25}s` }}>{w}{i < 2 ? '\u00a0' : ''}</span>
          ))}
        </h1>
        <p className={s.when}>{hero.invite} <b>{wedding.dateLabel}</b> at {wedding.venue}, {wedding.place}.</p>
        <a className="btn" href="#rsvp">RSVP now</a>
      </div>
      <div className={s.arch}><img src={hero.photo} alt={hero.alt} /></div>
      <div className={s.cue} aria-hidden="true" />
    </header>
  );
}
