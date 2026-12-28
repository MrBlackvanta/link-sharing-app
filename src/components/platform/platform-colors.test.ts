import { platforms } from "@/data";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";
import { platformColors } from "./platform-colors";

const css = readFileSync("src/app/globals.css", "utf8");

function token(name: string) {
  const hex = new RegExp(`--color-${name}: (#[0-9a-f]{6});`).exec(css)?.[1];
  if (!hex) throw new Error(`globals.css has no --color-${name}`);
  return hex;
}

function luminance(hex: string) {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(first: string, second: string) {
  const [light, dark] = [luminance(first), luminance(second)].sort(
    (a, b) => b - a,
  );
  return (light + 0.05) / (dark + 0.05);
}

describe("platform buttons", () => {
  it.each(platforms)("$name keeps its label at 4.5:1 or better", ({ id }) => {
    const [, background] = /\bbg-([\w-]+)/.exec(platformColors[id]) ?? [];
    const [, label] = /\btext-([\w-]+)/.exec(platformColors[id]) ?? [];

    expect(contrast(token(background), token(label))).toBeGreaterThanOrEqual(
      4.5,
    );
  });
});
