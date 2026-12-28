import s from './Events.module.css';
import { events } from '../content';
import { Reveal } from './Reveal';
import { velvet } from '../lib/velvet';
export function Events() {
  return (
    <section className={s.events} id="events" style={velvet(0.5)}>
      <div className="wrap">
        <Reveal as="h2">The celebrations</Reveal>
        <div className={s.grid}>
          {events.map(e => (
            <Reveal as="article" className={s.card} key={e.title}>
              <div className={s.ph}><img src={e.photo} alt={e.alt} loading="lazy" /></div>
              <div className={s.tx}>
                <h3>{e.title}</h3><p className={s.when}>{e.when}</p>
                <p className={s.venue}>{e.venue}</p><p className={`bn ${s.venueBn}`}>{e.venueBn}</p><p className={s.area}>{e.area}</p>
                <p>{e.text}</p>
                <a className={s.map} href={e.mapsUrl} target="_blank" rel="noopener">Open in Maps →</a>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
