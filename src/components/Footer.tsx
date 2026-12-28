import s from './Footer.module.css';
import { couple } from '../content';
import { shower } from '../lib/petals';
export function Footer() {
  return (
    <footer className={s.foot}>
      <div className={s.names}>{couple.partner1} &amp; {couple.partner2}</div>
      <div className={`bn ${s.bless}`}>{couple.footerBn}</div>
      <button className={s.shower} onClick={shower}>Shower us with petals</button>
      <small className={s.hint}>Tap anywhere on the page for a little burst of love</small>
    </footer>
  );
}
