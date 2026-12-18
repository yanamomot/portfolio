// The CSS gate (npm run lint:css, part of npm run lint). It keeps raw values out of the modules: every size, space, radius, colour and
// shadow is a token from app/globals.css, and text-related lengths are rem/em so they follow the browser's font size.
// A real exception is allowed only with a `stylelint-disable-next-line <rule> -- <reason>` comment, never by loosening a rule here.
// Built-in rules only: the few error-catching rules of stylelint-config-recommended are listed by hand, so no second dependency.

/** A length with a unit written inside a value: 12px, 1.5rem, -0.4em (a zero length, 0rem, is not a size and may stand in min() and max()). */
const RAW_LENGTH = '/(?<![\\d.])(?!0(px|rem|em)\\b)[\\d.]*\\d(px|rem|em)\\b/';

export default {
  rules: {
    // errors a linter should always catch
    'block-no-empty': true,
    'color-no-invalid-hex': true,
    'declaration-block-no-duplicate-properties': [true, { ignore: ['consecutive-duplicates-with-different-values'] }],
    'declaration-block-no-shorthand-property-overrides': true,
    'function-no-unknown': true,
    'no-duplicate-selectors': true,
    'property-no-unknown': [true, { ignoreProperties: ['composes'] }],
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global', 'local'] }],
    'unit-no-unknown': true,

    // colours: only tokens (the literals live in app/globals.css, see the override below)
    'color-no-hex': true,
    'color-named': 'never',
    'function-disallowed-list': ['/^(rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color|color-mix)$/'],

    // units: no px (font, space, radius and shadow follow the font size); media queries in em (40em = 640px)
    'unit-disallowed-list': ['px'],
    'media-feature-name-value-allowed-list': { '/width$/': ['/^[\\d.]+em$/'] },

    // tokens required: type, space, radius, shadow and focus never take a literal length
    'declaration-property-value-disallowed-list': {
      'font-size': [RAW_LENGTH, '/%/'],
      'line-height': ['/^(?!0$)[\\d.]+(px|rem|em)?$/'],
      '/^(margin|padding)(-|$)/': [RAW_LENGTH],
      '/^(row-gap|column-gap|gap)$/': [RAW_LENGTH],
      '/^(inset|top|right|bottom|left)(-|$)/': [RAW_LENGTH],
      'border-radius': [RAW_LENGTH],
      'box-shadow': [RAW_LENGTH],
      'outline-offset': [RAW_LENGTH],
      'text-underline-offset': [RAW_LENGTH],
      'text-decoration-thickness': [RAW_LENGTH],
      '/^border(-[a-z]+)*-width$/': [RAW_LENGTH],
      // the rest of the system: weight, tracking, sizes, measure, the photo's tone, timing and icon lines are tokens too
      'font-weight': ['/^\\d+$/', '/^(normal|bold|bolder|lighter)$/'],
      'letter-spacing': [RAW_LENGTH],
      'text-indent': [RAW_LENGTH],
      '/^(min-|max-)?(width|height|inline-size|block-size)$/': [RAW_LENGTH, '/\\d+ch\\b/'],
      // any function but var(): a token, never a raw saturate() or blur(), also after a token
      filter: ['/\\b(?!var\\b)[a-z-]+\\(/'],
      // a duration written out, but not the fallback inside var(--x, 0.4s): the pen's timing is set from script (writer.ts)
      '/^(transition|animation)(-duration|-delay)?$/': ['/(?<!var\\(--[\\w-]+,\\s?)(^|[\\s,(*/+-])[\\d.]+m?s\\b/i'],
      // the shorthand may only inherit or take tokens: a number in it is a raw weight, size or line-height
      '/^font$/': ['/\\d/'],
      'stroke-width': ['/^[\\d.]+$/'],
    },
  },
  overrides: [
    {
      // the token file: the one place where colours, px lines and radii are written down
      files: ['app/globals.css'],
      rules: {
        'color-no-hex': null,
        'function-disallowed-list': null,
        'unit-disallowed-list': null,
      },
    },
  ],
};
