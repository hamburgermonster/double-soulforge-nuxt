import antfu from '@antfu/eslint-config'

export default antfu({
  vue: true,
  typescript: true,
  formatters: {
    css: true,
    html: true,
    markdown: true
  },
  rules: {
    'no-console': 'warn',
    'vue/multi-word-component-names': 'off',
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/ban-ts-comment': 'off',
    'ts/ban-ts-comment': 'off',
    // 忽略Nuxt自动导入的类型检查错误
    '@typescript-eslint/no-undef': 'off',
    'no-undef': 'off'
  },
  ignores: ['**/.nuxt/**', '**/dist/**', '**/node_modules/**']
})
