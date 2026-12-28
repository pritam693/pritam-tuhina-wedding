import type { ElementType, ReactNode } from 'react';
import { useReveal } from '../lib/useReveal';
type Props = { as?: ElementType; className?: string; children: ReactNode };
/** Fades and lifts its content in when it scrolls into view. */
export function Reveal({ as: Tag = 'div', className = '', children }: Props) {
  const ref = useReveal<HTMLElement>();
  return <Tag ref={ref} className={`reveal ${className}`}>{children}</Tag>;
}
