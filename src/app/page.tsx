import { SITE_NAME } from "@/data";
import { pageMetadata } from "@/lib";

export const metadata = pageMetadata({
  title: `${SITE_NAME} | All your links in one place`,
  description:
    "Collect your GitHub, LinkedIn, YouTube and other profiles on one page, put them in the order you want, and share them all with a single link.",
  path: "/",
});

export default function LinksPage() {
  return (
    <main className="grow">
      <h1>Customize your links</h1>
    </main>
  );
}
