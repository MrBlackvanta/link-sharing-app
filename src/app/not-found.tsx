import { CardPage } from "@/components/layout";
import { PageIntro } from "@/components/ui";
import { SITE_NAME } from "@/data";
import { pageMetadata } from "@/lib";
import Link from "next/link";

export const metadata = pageMetadata({
  title: `Page not found | ${SITE_NAME}`,
  description: "The address may have a typo, or the page behind it is gone.",
  path: null,
});

export default function NotFound() {
  return (
    <CardPage>
      <PageIntro
        title="This link goes nowhere"
        description="The address may have a typo, or the page behind it is gone."
      />
      <Link href="/" className="v-btn-primary">
        Go to {SITE_NAME}
      </Link>
    </CardPage>
  );
}
