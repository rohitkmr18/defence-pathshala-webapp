import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // next/link loads every page whose link is on screen; AppLink waits until the learner reaches for it.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/components/common/AppLink.tsx"],
    rules: {
      "no-restricted-imports": ["error", { name: "next/link", message: "Import Link from @/components/common/AppLink instead." }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
