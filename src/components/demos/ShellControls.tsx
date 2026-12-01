'use client';

import type { KeyboardEvent } from 'react';
import styles from './ShellControls.module.css';

interface SegmentProps<T extends string> {
  /** Names the choice for assistive tech, e.g. "Mattress · Pallet". */
  label: string;
  options: readonly { value: T; label: string }[];
  /** null when no option holds (the first option then takes the Tab stop). */
  value: T | null;
  onChange(value: T): void;
  disabled?: boolean;
}

/*
 * Both controls use aria-disabled, not disabled: a demo can start or pause while one of them holds focus
 * (Play, or the demo leaving the screen), and a native disabled control drops focus to <body>.
 */

/**
 * A demo's own two-way switch (site world, outside the ERP screen): a radio group,
 * arrow keys move between the options as in any radio group.
 */
export function Segment<T extends string>({ label, options, value, onChange, disabled }: SegmentProps<T>) {
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const i = Math.max(0, options.findIndex((o) => o.value === value));
    const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
    const next = options[(i + step + options.length) % options.length];
    onChange(next.value);
    const group = e.currentTarget;
    requestAnimationFrame(() => group.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus());
  };
  return (
    <div className={styles.segment} role="radiogroup" aria-label={label} onKeyDown={disabled ? undefined : onKeyDown}>
      {options.map((option, index) => {
        const checked = option.value === value;
        const tabStop = checked || (value === null && index === 0);
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={tabStop ? 0 : -1}
            aria-disabled={disabled || undefined}
            className={styles.option}
            onClick={() => !disabled && !checked && onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

interface SwitchProps {
  label: string;
  checked: boolean;
  onChange(checked: boolean): void;
  disabled?: boolean;
}

/** A demo's own on/off switch (site world), e.g. "Lose connection". */
export function Switch({ label, checked, onChange, disabled }: SwitchProps) {
  return (
    <label className={styles.switch}>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        aria-disabled={disabled || undefined}
        onChange={(e) => !disabled && onChange(e.target.checked)}
      />
      <span className={styles.track} aria-hidden="true" />
      <span>{label}</span>
    </label>
  );
}
