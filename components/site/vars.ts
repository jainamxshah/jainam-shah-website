import type { CSSProperties } from 'react';

/** Inline CSS custom properties, which CSSProperties does not list. */
export const vars = (values: Record<`--${string}`, string | number>) => values as CSSProperties;
