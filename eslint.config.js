import js from "@eslint/js";
import globals from "globals";

export default [
  // Что игнорировать — не проверять
  {
    ignores: ["dist/", "node_modules/", "playground/"],
  },

  // Рекомендуемые правила ESLint
  js.configs.recommended,

  // Настройки для файлов проекта
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module", // ES-модули: import/export
      globals: {
        ...globals.browser,
        ...globals.es2021,
      },
    },
    rules: {
      eqeqeq: ["error", "always"], // только === / !==, никаких == / !=
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }], // неиспользуемые переменные
    },
  },
];
