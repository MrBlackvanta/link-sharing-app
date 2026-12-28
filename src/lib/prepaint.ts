import { PAGE_KEY } from "@/data";

export const PREPAINT_SCRIPT = `(() => {
  try {
    const { links } = JSON.parse(localStorage.getItem("${PAGE_KEY}"));
    if (!links.length) return;
    const root = document.documentElement;
    root.dataset.restoring = "";
    root.style.setProperty("--saved-links", links.length);
  } catch {}
})();`;

export function endRestoring() {
  const root = document.documentElement;
  delete root.dataset.restoring;
  root.style.removeProperty("--saved-links");
}
