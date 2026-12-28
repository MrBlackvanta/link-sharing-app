import { ACCOUNT_KEY, PAGE_KEY } from "@/data";

export const PREPAINT_SCRIPT = `(() => {
  document.addEventListener("submit", (event) => event.preventDefault());
  try {
    const root = document.documentElement;
    if (localStorage.getItem("${ACCOUNT_KEY}")) root.dataset.restoringAccount = "";
    const { links, profile } = JSON.parse(localStorage.getItem("${PAGE_KEY}"));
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
  delete root.dataset.restoringAccount;
  root.style.removeProperty("--saved-links");
}
