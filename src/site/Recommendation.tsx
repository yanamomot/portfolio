import type { FC } from 'react';
import { TRANSLATED_LABEL, type Testimonial } from '@/content/testimonials';
import styles from './Recommendation.module.css';

type RecommendationProps = {
  /** Whose recommendation. */
  author: Testimonial;
  /** The words shown: all of the recommendation or a sentence of it, exactly as written there. */
  text: string;
  /** `quote` is the small size, `lead` the 22 px one. */
  size?: 'quote' | 'lead';
};

/** A recommendation word for word, a hanging opening mark, and under it the author's face, name and post, and a note when it was translated. */
export const Recommendation: FC<RecommendationProps> = ({ author, text, size = 'quote' }) => {
  if (!author.text.includes(text)) throw new Error(`The quote is not in ${author.name}'s recommendation: ${text}`);
  return (
    <figure className={`${styles.root} ${styles[size]}`}>
      <blockquote className={styles.text}>
        <p>“{text}”</p>
      </blockquote>
      <figcaption className={styles.cite}>
        {/* decorative: the name is beside it. Lazy even on the home page's first screen: an image in view still loads right after layout, and an eager one would be preloaded by React ahead of the font. */}
        <img className={styles.avatar} src={author.avatar} width={100} height={100} alt="" loading="lazy" />
        <span>
          <span className={styles.name}>{author.name}</span>
          <span className={styles.role}>{author.post}</span>
          {author.translated && <span className={styles.role}>{TRANSLATED_LABEL}</span>}
        </span>
      </figcaption>
    </figure>
  );
};
