import type { FC } from 'react';
import { ASCENT, NOTE_LINE, noteLines, type Lettering } from './letters';
import { Pen } from './Pen';
import styles from './HandNote.module.css';

type HandNoteProps = {
  /** At most six lower-case words, written in her hand (docs/design/pen.md). */
  text: string;
  /** How wide a line may run, in letter units (a small letter is 22 high); a longer note breaks after a comma (noteLines). One line when absent. */
  maxWidth?: number;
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

/** The drawing of `lines`, sized in --note-unit. */
const NoteSvg: FC<{ lines: readonly Lettering[]; className?: string }> = ({ lines, className }) => {
  const width = Math.max(0, ...lines.map((line) => line.width));
  const height = NOTE_LINE * lines.length;
  return (
    <svg
      className={[styles.drawing, className].filter(Boolean).join(' ')}
      viewBox={`0 ${-ASCENT} ${width} ${height}`}
      style={{ width: `calc(${width} * var(--note-unit))`, aspectRatio: `${width} / ${height}` }}
      aria-hidden="true"
      focusable="false"
    >
      <HandLetters lines={lines} />
    </svg>
  );
};

/** One letter unit in rem, for the container query that breaks a note (HandNote.module.css's --note-unit). */
const UNIT_REM = 0.78125 / 22;

/**
 * A short note in her handwriting (never a font), written letter by letter when the reader reaches it. The letters are
 * built here, on the server; the browser gets finished paths. The drawing is decorative; the words stay in the DOM as
 * text for screen readers. With reduced motion or no script it is simply there, written. It keeps one size at every
 * width: with `maxWidth` it is written on one line where its place is wide enough and in lines no wider than
 * `maxWidth` where it is not, by a container query on its own place; it never shrinks.
 */
export const HandNote: FC<HandNoteProps> = ({ text, maxWidth }) => {
  const oneLine = noteLines(text);
  const broken = maxWidth === undefined ? oneLine : noteLines(text, maxWidth);
  const note = (
    <Pen className={styles.root}>
      <NoteSvg lines={oneLine} className={styles.oneLine} />
      {broken.length > oneLine.length ? <NoteSvg lines={broken} className={styles.broken} /> : null}
      <span className="visually-hidden">{text}</span>
    </Pen>
  );
  if (broken.length === oneLine.length) return note;

  // the note's place is the container; one line from the width that line needs, in rem like --note-unit
  const id = text.replace(/[^a-z0-9]+/gi, '-');
  const scope = `[data-hand-note='${id}']`;
  const oneLineRem = Math.ceil(Math.max(...oneLine.map((line) => line.width)) * UNIT_REM * 1000) / 1000;
  return (
    <span className={styles.place} data-hand-note={id}>
      <style>{`@container (width < ${oneLineRem}rem) { ${scope} .${styles.oneLine} { display: none; } ${scope} .${styles.broken} { display: block; } }`}</style>
      {note}
    </span>
  );
};
