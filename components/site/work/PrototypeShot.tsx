import Image from 'next/image';
import type { Shot } from '@/lib/site/prototypes';

/** A real screenshot in the site's product window. */
export default function PrototypeShot({
  name,
  shot,
  sizes,
  priority,
  decorative,
}: {
  name: string;
  shot: Shot;
  sizes: string;
  priority?: boolean;
  /** Inside a link that already says the name. */
  decorative?: boolean;
}) {
  return (
    <div className="frame real" aria-hidden={decorative}>
      <div className="bar">
        <i />
        <i />
        <i />
        <span>{name}</span>
        <em>prototype screen</em>
      </div>
      <Image src={shot.src} alt={shot.alt} width={1280} height={816} sizes={sizes} priority={priority} />
    </div>
  );
}
