import s from './Events.module.css';
import { events } from '../content';
import { Reveal } from './Reveal';
export function Events() {
  return (
    <section className={s.events} id="events">
      <div className="wrap">
        <Reveal as="h2">The celebrations</Reveal>
        <div className={s.grid}>
          {events.map(e => (
            <Reveal as="article" className={s.card} key={e.title}>
              <div className={s.ph}><img src={e.photo} alt={e.alt} loading="lazy" /></div>
              <div className={s.tx}>
                <h3>{e.title}</h3><p className={s.when}>{e.when}</p><p>{e.text}</p>
                <a href={e.mapsUrl}>Open in Maps →</a>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
