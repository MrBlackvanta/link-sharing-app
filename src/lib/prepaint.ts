import { PAGE_KEY } from "@/data";

export const PREPAINT_SCRIPT = `(() => {
  document.addEventListener("submit", (event) => event.preventDefault());
  try {
    const { links, profile } = JSON.parse(localStorage.getItem("${PAGE_KEY}"));
    const root = document.documentElement;
    if (links?.length) {
      root.dataset.restoringLinks = "";
      root.style.setProperty("--saved-links", links.length);
    }
    if (profile?.firstName) {
      root.dataset.restoringProfile = profile.email ? "with-email" : "name-only";
    }
  } catch {}
})();`;

export function endRestoring() {
  const root = document.documentElement;
  delete root.dataset.restoringLinks;
  delete root.dataset.restoringProfile;
  root.style.removeProperty("--saved-links");
}
