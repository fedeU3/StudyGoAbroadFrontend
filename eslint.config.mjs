import eslint from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

export default tseslint.config(
  // Ignorados globales (en flat config tienen que ir en un objeto solo)
  {
    ignores: [
      'dist/',
      'node_modules/',
      'coverage/',
      'cypress/',
      'cypress.config.ts',
      'eslint.config.mjs',
    ],
  },

  // Base JS
  eslint.configs.recommended,

  // TypeScript (mantengo tu set actual para no “subir” reglas de golpe)
  ...tseslint.configs.recommended,

  // React Hooks (Rules of Hooks + exhaustive-deps)
  {
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
    },
  },

  // React Refresh (preset para Vite)
  reactRefresh.configs.vite,
  {
    // Solo afecta al hot reload en desarrollo; igual que la plantilla de Vite, avisa sin bloquear
    rules: {
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },

  // Prettier: apaga reglas que chocan con formateo
  prettier,

  // Tus ajustes de proyecto
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.es2021,
      },
      parserOptions: {
        // Opción moderna (recomendada por typescript-eslint) para proyectos con TS “real”
        // Si te diera problemas, abajo te dejo el fallback con `project`.
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // ✅ quitado: '@typescript-eslint/interface-name-prefix' (regla removida)

      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],
    },
  },
);
