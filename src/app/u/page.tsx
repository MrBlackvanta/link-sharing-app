import { SITE_NAME } from "@/data";
import { pageMetadata } from "@/lib";
import { MissingPage, PageFrame, ServedPage } from "@/views/preview";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata({
    title: `Page not found | ${SITE_NAME}`,
    description: `There’s no ${SITE_NAME} page at this address.`,
    path: null,
  }),
  robots: { index: false },
};

export default function PublicPage() {
  return (
    <PageFrame>
      <ServedPage>
        <MissingPage />
      </ServedPage>
    </PageFrame>
  );
}
