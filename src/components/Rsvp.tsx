import { useState, type FormEvent } from 'react';
import s from './Rsvp.module.css';
import { couple, rsvp } from '../content';
import { Reveal } from './Reveal';
import { burst } from '../lib/petals';
import { velvet } from '../lib/velvet';
type Sent = { name: string; attending: boolean; link: string };
export function Rsvp() {
  const [sent, setSent] = useState<Sent | null>(null);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get('name') || '').trim(), att = String(f.get('att')), guests = String(f.get('guests')), note = String(f.get('note') || '').trim();
    const text = `RSVP for ${couple.partner1} & ${couple.partner2}'s wedding\nName: ${name}\n${att}\nGuests: ${guests}${note ? `\nNote: ${note}` : ''}`;
    setSent({ name, attending: att.startsWith('Joyfully'), link: `https://wa.me/?text=${encodeURIComponent(text)}` });
    const r = e.currentTarget.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 40, 70);
  };
  return (
    <section className={s.rsvp} id="rsvp" style={velvet(0.35)}>
      <div className={`wrap ${s.grid}`}>
        <Reveal className={s.side}><img src={rsvp.photo} alt={rsvp.alt} loading="lazy" /></Reveal>
        <Reveal>
          <h2>Will you join us?</h2>
          <p>{rsvp.intro}</p>
          {sent ? (
            <div className={s.done} aria-live="polite">
              <h3>Thank you, {sent.name}!</h3>
              <p>{sent.attending ? "We can't wait to celebrate with you." : "We'll miss you, and we're grateful for your love."} Send your reply to us so we get it:</p>
              <a href={sent.link}>Send on WhatsApp →</a>
            </div>
          ) : (
            <form className={s.form} onSubmit={submit}>
              <label>Your name<input name="name" required placeholder="Full name" autoComplete="name" /></label>
              <div className={s.chips} role="radiogroup" aria-label="Attending">
                <label><input type="radio" name="att" value="Joyfully attending" defaultChecked /><span>Joyfully attending</span></label>
                <label><input type="radio" name="att" value="Sadly can't make it" /><span>Sadly can't make it</span></label>
              </div>
              <label>Number of guests<select name="guests">{rsvp.guestOptions.map(o => <option key={o}>{o}</option>)}</select></label>
              <label>A note for the couple<textarea name="note" rows={3} placeholder="Your wishes" /></label>
              <button className="btn" type="submit">Send RSVP</button>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
