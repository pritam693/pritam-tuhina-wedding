import type { CSSProperties } from 'react';
/** The same burgundy velvet the opening uses, darkened by `shade` (0–1). Inline so the image path stays relative to the page. */
export const velvet = (shade = 0.55): CSSProperties => ({
  backgroundImage: `linear-gradient(rgba(34,3,7,${shade}),rgba(34,3,7,${shade})), url(img/velvet_l.jpg)`,
  backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'scroll',
});
