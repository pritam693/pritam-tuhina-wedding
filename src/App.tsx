import { useState } from 'react';
import { Opening } from './components/Opening';
import { Hero } from './components/Hero';
import { Countdown } from './components/Countdown';
import { Gallery } from './components/Gallery';
import { Events } from './components/Events';
import { Rsvp } from './components/Rsvp';
import { Footer } from './components/Footer';
import { Petals } from './components/Petals';
import { burst, setAmbient } from './lib/petals';

export default function App() {
  const [opening, setOpening] = useState(true);
  const enter = () => {
    document.body.classList.add('ready');
    setAmbient(innerWidth < 700 ? 22 : 40);
    burst(innerWidth / 2, innerHeight / 2, 60);
    window.setTimeout(() => setOpening(false), 1100);   // unmount after the fade
  };
  return (
    <>
      <Petals />
      {opening && <Opening onEnter={enter} />}
      <Hero />
      <Countdown />
      <Gallery />
      <Events />
      <Rsvp />
      <Footer />
    </>
  );
}
