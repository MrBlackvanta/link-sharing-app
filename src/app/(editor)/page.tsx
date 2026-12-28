import { PageIntro } from "@/components/ui";
import { SITE_NAME } from "@/data";
import { pageMetadata } from "@/lib";
import { LinksForm } from "@/views/links";

export const metadata = pageMetadata({
  title: `${SITE_NAME} | All your links in one place`,
  description:
    "Collect your GitHub, LinkedIn, YouTube and other profiles on one page, put them in the order you want, and share them all with a single link.",
  path: "/",
});

export default function LinksPage() {
  return (
    <LinksForm>
      <PageIntro
        title="Customize your links"
        description="Add/edit/remove links below and then share all your profiles with the world!"
      />
    </LinksForm>
  );
}
