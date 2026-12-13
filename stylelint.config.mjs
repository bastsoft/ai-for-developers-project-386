// Formatting of styles is the job of Prettier (`pnpm format`): Stylelint only
// looks for errors and inconsistencies. `stylelint-config-standard` has no rules
// that only argue about layout, so the two do not conflict.
export default {
  // The build output (apps/client/dist, apps/server/dist) has bundled CSS.
  ignoreFiles: ['**/dist/**'],
  extends: ['stylelint-config-standard', 'stylelint-config-recommended-vue'],
  rules: {
    // The directives of Tailwind CSS 4 are not known to Stylelint.
    'at-rule-no-unknown': [
      true,
      {
        ignoreAtRules: [
          'tailwind',
          'apply',
          'config',
          'theme',
          'source',
          'utility',
          'variant',
          'custom-variant',
          'plugin',
          'reference',
        ],
      },
    ],
    // The prelude of `@apply` is a list of utilities, not CSS syntax.
    'at-rule-prelude-no-invalid': [true, { ignoreAtRules: ['apply'] }],
    // Both forms are used: `@import "tailwindcss";` imports a package,
    // `@import url("…")` loads the font.
    'import-notation': null,
    // The colours of `index.css` come from the shadcn-vue registry as
    // `oklch(0.985 0 0)`; the preset would demand `oklch(98.5% 0deg 0)`.
    'hue-degree-notation': null,
    'lightness-notation': null,
  },
}
