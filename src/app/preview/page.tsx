import { SITE_NAME } from "@/data";
import { pageMetadata } from "@/lib";

export const metadata = pageMetadata({
  title: `Preview | ${SITE_NAME}`,
  description:
    "See your page the way visitors will, then copy its link and share it.",
  path: "/preview",
});

export default function PreviewPage() {
  return (
    <main className="grow">
      <h1>Preview</h1>
    </main>
  );
}
