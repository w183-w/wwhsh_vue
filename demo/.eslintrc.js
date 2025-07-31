// https://eslint.org/docs/user-guide/configuring

module.exports = {
  root: true,
  parserOptions: {
    parser: 'babel-eslint'
  },
  env: {
    browser: true,
  },
  extends: [
    // https://github.com/vuejs/eslint-plugin-vue#priority-a-essential-error-prevention
    // consider switching to `plugin:vue/strongly-recommended` or `plugin:vue/recommended` for stricter rules.
    'plugin:vue/essential', 
    // https://github.com/standard/standard/blob/master/docs/RULES-en.md
    'standard'
  ],
  // required to lint *.vue files
  plugins: [
    'vue'
  ],
  // add your custom rules here
  rules: {
    // allow async-await
    'generator-star-spacing': 'off',
    // allow debugger during development
    'no-debugger': process.env.NODE_ENV === 'production' ? 'error' : 'off',
    // 完全关闭所有格式规则
    'semi': 'off',
    'space-before-function-paren': 'off',
    'comma-dangle': 'off',
    'no-trailing-spaces': 'off',
    'eol-last': 'off',
    'no-multiple-empty-lines': 'off',
    'no-multi-spaces': 'off',
    'no-unused-vars': 'off',
    'no-dupe-keys': 'off',
    'vue/no-dupe-keys': 'off',
    'vue/valid-v-model': 'off',
    'handle-callback-err': 'off',
    'padded-blocks': 'off',
    'indent': 'off',
    'quotes': 'off',
    'object-curly-spacing': 'off',
    'array-bracket-spacing': 'off',
    'comma-spacing': 'off',
    'key-spacing': 'off',
    'keyword-spacing': 'off',
    'space-before-blocks': 'off',
    'space-in-parens': 'off',
    'space-infix-ops': 'off',
    'spaced-comment': 'off',
    'template-curly-spacing': 'off',
    'vue/html-indent': 'off',
    'vue/max-attributes-per-line': 'off',
    'vue/singleline-html-element-content-newline': 'off',
    'vue/multiline-html-element-content-newline': 'off',
    'vue/html-closing-bracket-newline': 'off',
    'vue/html-closing-bracket-spacing': 'off',
    'vue/require-default-prop': 'off',
    'vue/require-prop-types': 'off',
    'vue/order-in-components': 'off',
    'vue/this-in-template': 'off',
    'vue/no-unused-components': 'off',
    'vue/no-unused-vars': 'off',
    'vue/no-v-html': 'off',
    'vue/require-v-for-key': 'off',
    'vue/valid-template-root': 'off',
    'vue/no-parsing-error': 'off'
  }
}
