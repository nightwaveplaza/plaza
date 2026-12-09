import eslint from '@eslint/js'
import eslintConfigPrettier from 'eslint-config-prettier'
import noRelativeImportPaths from 'eslint-plugin-no-relative-import-paths'
import eslintPluginVue from 'eslint-plugin-vue'
import globals from 'globals'
import typescriptEslint from 'typescript-eslint'

export default typescriptEslint.config(
  { ignores: ['*.d.ts', '**/coverage', '**/dist'] },
  {
    extends: [
      eslint.configs.recommended,
      ...typescriptEslint.configs.recommended,
      ...eslintPluginVue.configs['flat/recommended'],
    ],
    files: ['**/*.{ts,vue}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: {
        parser: typescriptEslint.parser,
      },
    },
    rules: {
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn', {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        }],
      '@typescript-eslint/ban-ts-comment': 'warn',

      'vue/multi-word-component-names': 'off',
      'vue/no-v-html': 'off',
      'vue/require-default-prop': 'off',

      'vue/html-self-closing': 'off',

      'no-console': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
      'no-debugger': process.env.NODE_ENV === 'production' ? 'warn' : 'off',

    },
  },
  {
    files: ['src/**/*.{ts,vue}'],
    plugins: {
      'no-relative-import-paths': noRelativeImportPaths,
    },
    rules: {
      'no-relative-import-paths/no-relative-import-paths': [
        'error',
        { allowSameFolder: false, rootDir: 'src', prefix: '@' },
      ],
    },
  },
  {
    files: ['src/ui/**/*.{ts,vue}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@app/*',
                '@app',
                '@web/*',
                '@web',
                '@mobile/*',
                '@mobile',
                '@locales/*',
                '@locales',
                '**/app/**',
                '**/web/**',
                '**/mobile/**',
                '**/locales/**',
              ],
              message: 'src/ui must not depend on @app, @web, @mobile, or @locales.',
            },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'ImportExpression[source.value=/^(@(app|web|mobile|locales)(\\/|$)|\\.\\.?\\/|\\/.*\\/(app|web|mobile|locales)\\/)/]',
          message:
            'src/ui must not dynamically import @app, @web, @mobile, @locales, or relative paths.',
        },
      ],
    },
  },
  {
    files: ['src/app/**/*.{ts,vue}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@web/*', '@web', '@mobile/*', '@mobile', '**/web/**', '**/mobile/**'],
              message: 'src/app must not depend on @web or @mobile.',
            },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'ImportExpression[source.value=/^(@(web|mobile)(\\/|$)|\\.\\.?\\/|\\/.*\\/(web|mobile)\\/)/]',
          message: 'src/app must not dynamically import @web, @mobile, or relative paths.',
        },
      ],
    },
  },
  eslintConfigPrettier,
)
