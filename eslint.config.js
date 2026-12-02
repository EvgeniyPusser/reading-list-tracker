import tseslint from "typescript-eslint";
import importX from "eslint-plugin-import-x";
import react from "eslint-plugin-react";
export default tseslint.config(
  { ignores: ["**/dist/**", "**/api-types.ts"] },
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: { "import-x": importX, react },
    rules: {
      "import-x/no-default-export": "error",
      "react/no-danger": "error",
    },
  },
  {
    files: ["**/*.config.ts"],
    rules: { "import-x/no-default-export": "off" },
  },
  {
    files: ["backend/src/routes/**/*.ts"],
    rules: {
      "no-restricted-imports": ["error", { patterns: ["**/models/**"] }],
    },
  },
);
