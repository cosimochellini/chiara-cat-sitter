import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import reactHooks from 'eslint-plugin-react-hooks'
import reactDoctor from 'eslint-plugin-react-doctor'
import globals from 'globals'

export default tseslint.config(
  {
    ignores: [
      '.netlify',
      '.output',
      '.nitro',
      '.tanstack',
      'dist',
      'coverage',
      'node_modules',
      'src/routeTree.gen.ts',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser },
    },
    plugins: {
      'react-hooks': reactHooks,
      // Register the react-doctor plugin once, then pull in both rule sets
      // (the standalone plugin cannot run project-level security scans;
      // for those use the pinned local CLI via `pnpm run doctor`).
      'react-doctor': reactDoctor,
    },
    settings: {
      'react-doctor': {
        // Il React Compiler è attivo (vite.config.ts): react-doctor spegne le
        // regole di memoizzazione manuale che il compiler rende ridondanti.
        capabilities: ['react-compiler'],
        // Radice del progetto: anchor-target-exists cerca gli id (es. #contatti)
        // in tutti i sorgenti, non solo nel file del link.
        rootDirectory: import.meta.dirname,
      },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...reactDoctor.configs.recommended.rules,
      ...reactDoctor.configs['tanstack-start'].rules,
    },
  },
  {
    // Le route TanStack definiscono il componente accanto a `Route` senza
    // esportarlo: il code-splitting del router lo sposta in un modulo a parte,
    // quindi il Fast Refresh funziona. Esportarlo lo toglierebbe dallo split.
    files: ['src/routes/**/*.tsx'],
    rules: { 'react-doctor/only-export-components': 'off' },
  },
  {
    // I test (Vitest + Testing Library) e il setup accedono anche ai global di
    // Node (readFile, ecc.) oltre a quelli browser.
    files: ['tests/**/*.{ts,tsx}', '**/*.test.{ts,tsx}'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },
)
