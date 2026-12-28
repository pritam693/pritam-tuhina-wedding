/**
 * Everything guests read lives here. Edit this file to change names, dates,
 * venues, photos or captions — no component code needs to change.
 */
export const couple = {
  partner1: 'Pritam',
  partner2: 'Tuhina',
  monogram: 'P&T',
  blessingBn: 'শুভ বিবাহ',
  footerBn: 'ভালোবাসা ও আশীর্বাদ নিয়ে আসবেন',
};

export const wedding = {
  /** Local date & time used by the countdown (months are 0-based: 3 = April). */
  date: new Date(2027, 3, 25, 18, 0, 0),
  dateLabel: 'Sunday, 25 April 2027',
  venue: 'Khushali@29',
  venueBn: 'খুশালী@২৯',
  place: 'Dum Dum, Kolkata',
  mapsUrl: 'https://maps.app.goo.gl/PmCJk7Dv7UfZ9E538?g_st=ic',
};

export type EventInfo = { title: string; when: string; venue: string; venueBn: string; area: string; text: string; photo: string; alt: string; mapsUrl: string };
export const events: EventInfo[] = [
  {
    title: 'Wedding ceremony',
    when: wedding.dateLabel,
    venue: wedding.venue,
    venueBn: wedding.venueBn,
    area: wedding.place,
    text: 'Join us for the vows, the rituals and a joyful evening with family and friends.',
    photo: 'img/p3.jpg',
    alt: 'Pritam and Tuhina looking at each other',
    mapsUrl: wedding.mapsUrl,
  },
  {
    title: 'Reception',
    when: 'Sunday, 2 May 2027',
    venue: 'Prafulla Banquet',
    venueBn: 'প্রফুল্ল ব্যাংকোয়েট',
    area: 'B.T. Road, Kolkata',
    text: 'An evening of dinner, music and dancing to celebrate the newlyweds.',
    photo: 'img/p9.jpg',
    alt: 'Pritam and Tuhina in a garden',
    mapsUrl: 'https://maps.app.goo.gl/r9sjnmsrHURTRPjA8?g_st=ic',
  },
];

export type Photo = { src: string; caption: string; tilt: number };
export const photos: Photo[] = [
  { src: 'img/p5.jpg', caption: 'Us', tilt: -4 },
  { src: 'img/p2.jpg', caption: 'That look', tilt: 3 },
  { src: 'img/p1.jpg', caption: 'Stolen glance', tilt: -2 },
  { src: 'img/p7.jpg', caption: 'Haldi vibes', tilt: 5 },
  { src: 'img/p8.jpg', caption: 'Sunny days', tilt: -3 },
  { src: 'img/p4.jpg', caption: 'Hand in hand', tilt: 2 },
  { src: 'img/p6.jpg', caption: 'Smiles', tilt: -5 },
  { src: 'img/p9.jpg', caption: 'Our favourite', tilt: 3 },
  { src: 'img/p3.jpg', caption: 'Forever', tilt: -1 },
];

export const hero = {
  photo: 'img/p5.jpg',
  alt: 'Pritam and Tuhina smiling under a floral archway',
  invite: 'Together with our families, we invite you to celebrate our wedding on',
};

export const rsvp = {
  photo: 'img/p7.jpg',
  alt: 'Pritam and Tuhina in yellow at the haldi',
  intro: "Let us know you're coming and we'll save you a seat (and a plate of mishti).",
  guestOptions: ['1', '2', '3', '4', '5+'],
};
