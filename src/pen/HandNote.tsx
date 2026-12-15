import type { FC } from 'react';
import { ASCENT, NOTE_LINE, noteLines, type Lettering } from './letters';
import { Pen } from './Pen';
import styles from './HandNote.module.css';

type HandNoteProps = {
  /** Up to five lower-case words, written in her hand. */
  text: string;
  /** How wide a line may run, in letter units (a small letter is 22 high); a longer note breaks after a comma (noteLines). One line when absent. */
  maxWidth?: number;
  /** How tall the small letters are: `sm` 10 px, `md` 12.5 px, `lg` 20 px (a signature). */
  size?: 'sm' | 'md' | 'lg';
  /** What a screen reader hears instead of the drawing; the note itself when absent. */
  label?: string;
};

/** The strokes of a written note, line under line, in letter units with the first baseline at y 0. Plate places them itself. */
export const HandLetters: FC<{ lines: readonly Lettering[] }> = ({ lines }) =>
  lines.map((line, row) => (
    <g key={row} transform={`translate(0 ${row * NOTE_LINE})`}>
      {line.strokes.map(({ d }, index) => (
        <path key={index} d={d} pathLength={1} data-pen-stroke="note" />
      ))}
    </g>
  ));

/**
 * A short note in her handwriting (never a font), written letter by letter when the reader reaches it. The letters are
 * built here, on the server; the browser gets finished paths. The drawing is decorative; the words stay in the DOM as
 * text for screen readers. With reduced motion or no script it is simply there, written.
 */
export const HandNote: FC<HandNoteProps> = ({ text, size = 'md', label = text, maxWidth }) => {
  const lines = noteLines(text, maxWidth);
  const width = Math.max(0, ...lines.map((line) => line.width));
  const height = NOTE_LINE * lines.length;

  return (
    <Pen className={`${styles.root} ${styles[size]}`}>
      <svg
        className={styles.drawing}
        viewBox={`0 ${-ASCENT} ${width} ${height}`}
        style={{ width: `calc(${width} * var(--note-unit))`, aspectRatio: `${width} / ${height}` }}
        aria-hidden="true"
        focusable="false"
      >
        <HandLetters lines={lines} />
      </svg>
      <span className="visually-hidden">{label}</span>
    </Pen>
  );
};
