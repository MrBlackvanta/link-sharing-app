import { SITE_NAME } from "@/data";
import type { Metadata } from "next";

const shareImage = {
  url: "/opengraph-image.jpg",
  width: 1200,
  height: 630,
  alt: `A phone showing a finished ${SITE_NAME} page: a photo, a name, an email and a colorful button for each link.`,
};

export const openGraphBase = {
  siteName: SITE_NAME,
  locale: "en_US",
  type: "website",
  images: [shareImage],
} satisfies Metadata["openGraph"];

export const twitterBase = {
  card: "summary_large_image",
  images: [shareImage],
} satisfies Metadata["twitter"];

type PageMetadata = {
  title: string;
  description: string;
  path: string | null;
};

export function pageMetadata({
  title,
  description,
  path,
}: PageMetadata): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      ...openGraphBase,
      title,
      description,
      ...(path && { url: path }),
    },
    twitter: { ...twitterBase, title, description },
  };
}
