import { PAGE_CARD_ID, platformById, SERVED_PAGE_ID, SITE_NAME } from "@/data";
import { fullName, type Page } from "@/lib";
import ProfileCard from "@/views/preview/profile-card";
import { renderToString } from "react-dom/server";

const listOf = new Intl.ListFormat("en");

export function describePage({ profile, links }: Page) {
  const name = fullName(profile);
  const platforms = [
    ...new Set(links.map(({ platform }) => platformById[platform].name)),
  ];
  return {
    title: `${name || "All my links"} | ${SITE_NAME}`,
    description: [
      name ? `Find ${name}` : "Find me",
      platforms.length > 0 ? `on ${listOf.format(platforms)}.` : "here.",
    ].join(" "),
  };
}

function servedPageScript(page: Page) {
  const json = JSON.stringify(page).replaceAll("<", String.raw`\u003c`);
  return `<script type="application/json" id="${SERVED_PAGE_ID}">${json}</script>`;
}

export function fillShell(
  shell: Response,
  page: Page | null,
  isOwner: boolean,
) {
  const rewriter = new HTMLRewriter();

  if (page) {
    const { title, description } = describePage(page);
    const card = renderToString(<ProfileCard {...page} />);
    const setContent = (content: string) => ({
      element: (element: RewrittenElement) => {
        element.setAttribute("content", content);
      },
    });
    rewriter
      .on("title", { element: (element) => element.setInnerContent(title) })
      .on('meta[name="description"]', setContent(description))
      .on('meta[property="og:title"]', setContent(title))
      .on('meta[property="og:description"]', setContent(description))
      .on('meta[name="twitter:title"]', setContent(title))
      .on('meta[name="twitter:description"]', setContent(description))
      .on(`#${PAGE_CARD_ID}`, {
        element: (element) => element.setInnerContent(card, { html: true }),
      });
  }

  if (page && isOwner) {
    const data = servedPageScript(page);
    rewriter.on("body", {
      element: (element) => element.append(data, { html: true }),
    });
  } else {
    rewriter.on('script, link[as="script"], header', {
      element: (element) => element.remove(),
    });
  }

  return new Response(rewriter.transform(shell).body, {
    status: page ? 200 : 404,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-cache",
    },
  });
}
