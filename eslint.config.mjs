// ESLint for JusttPrint's JavaScript: the server (src/server, src/core), scripts, tests, the helper
// and the plain browser scripts in src/web/public.
//
// The web UI (src/web, TypeScript) is checked by `tsc` in strict mode instead: typescript-eslint
// does not support TypeScript 7 yet (it needs < 6.1). Add it here once it does.
//
//   npm run lint
import js from '@eslint/js';
import globals from 'globals';

/** Rules on top of the recommended ones: real mistakes are errors, leftovers are warnings. */
const rules = {
  'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none', ignoreRestSiblings: true, varsIgnorePattern: '^_' }],
  'no-empty': ['error', { allowEmptyCatch: true }],
  'no-constant-condition': ['error', { checkLoops: false }],
  'no-control-regex': 'off',
  'no-useless-escape': 'warn',
  'no-prototype-builtins': 'off',
  'prefer-const': ['warn', { destructuring: 'all' }],
  eqeqeq: ['warn', 'smart'],
  // New in ESLint 10's recommended set; worth fixing over time, not errors for code written before.
  'preserve-caught-error': 'warn',
  'no-useless-assignment': 'warn'
};

/** Files that also run in the browser (they check `typeof window` / `typeof fflate` first). */
const SHARED = ['src/shared/**/*.js'];

export default [
  {
    ignores: [
      'node_modules/**',
      'web-build/**',
      'dist/**',
      'vendor/**',
      'docs/**',
      'assets/**',
      'tests/e2e/.work/**',
      'tests/perf/.work/**',
      // The documentation site's Python environment and build output (mkdocs).
      '.venv/**',
      'site/**',
      'tests/fixtures/**',
      'test-results/**',
      'playwright-report/**',
      // TypeScript: checked by tsc (see above). The plain scripts in src/web/public are linted here.
      'src/web/*',
      '!src/web/public/'
    ]
  },
  js.configs.recommended,
  {
    // Node, CommonJS: the server, shared core code, scripts, tests, the helper and the OrcaSlicer plugin's test runner.
    files: ['src/**/*.js', 'scripts/**/*.js', 'tests/**/*.js', 'helper/**/*.js', 'orca-plugin/**/*.js'],
    ignores: ['src/web/public/**'],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'commonjs',
      // Some of these files also run in the browser's parse worker (self.*).
      globals: { ...globals.node, ...globals.worker }
    },
    rules
  },
  {
    // Browser code in Node files: shared files, and functions run in a page (Playwright's and
    // Puppeteer's page.evaluate in the end-to-end tests, the thumbnail worker, the icon builder).
    files: [...SHARED, 'tests/e2e/**/*.js', 'tests/perf/**/*.js', 'src/server/thumbnail-worker.js', 'scripts/build-icons.js'],
    languageOptions: { globals: { ...globals.browser, fflate: 'readonly' } }
  },
  {
    // Plain scripts outside the app (no bundler): the Puter sign-in popup and the service worker.
    files: ['src/web/public/**/*.js'],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'script',
      globals: { ...globals.browser, ...globals.serviceworker }
    },
    rules
  },
  {
    files: ['*.mjs', 'scripts/**/*.mjs', 'src/**/*.mjs'],
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: globals.node },
    rules
  }
];
