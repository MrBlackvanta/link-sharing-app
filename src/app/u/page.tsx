import { SITE_NAME } from "@/data";
import { openGraphBase, twitterBase } from "@/lib";
import { MissingPage, PageFrame, ServedPage } from "@/views/preview";
import type { Metadata } from "next";

const title = `Page not found | ${SITE_NAME}`;
const description = `There’s no ${SITE_NAME} page at this address.`;

export const metadata: Metadata = {
  title,
  description,
  robots: { index: false },
  openGraph: { ...openGraphBase, title, description },
  twitter: { ...twitterBase, title, description },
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
