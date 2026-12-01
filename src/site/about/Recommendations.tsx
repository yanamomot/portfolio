import { RECOMMENDATIONS } from '@/content/site/about';
import { References } from '@/site/home/References';

/** Both LinkedIn recommendations in full, with the authors' names and roles; the Ukrainian one says it is translated. */
export function Recommendations() {
  return <References items={RECOMMENDATIONS.items} />;
}
