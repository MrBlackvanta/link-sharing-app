import { fileURLToPath } from "node:url";
import { defineConfig } from "vite-plus";
import { house } from "./lint/house.mjs";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    include: ["{src,server}/**/*.test.{ts,tsx}"],
    restoreMocks: true,
  },
  ...house({
    overrides: [
      {
        files: ["server/http.ts"],
        rules: { "eslint/no-console": "off" },
      },
      {
        files: ["src/components/icons/logo.tsx"],
        rules: { "jsx-a11y/prefer-tag-over-role": "off" },
      },
      {
        files: ["src/views/editor/phone-preview.tsx"],
        rules: { "jsx-a11y/no-noninteractive-tabindex": "off" },
      },
      {
        files: ["src/views/links/platform-select.tsx"],
        rules: {
          "jsx-a11y/click-events-have-key-events": "off",
          "jsx-a11y/prefer-tag-over-role": "off",
        },
      },
    ],
  }),
});
