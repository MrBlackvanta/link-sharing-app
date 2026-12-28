import { PAGE_CARD_ID, platformById, SERVED_PAGE_ID, SITE_NAME } from "@/data";
import { fullName, publicPath, type Page } from "@/lib";
import ProfileCard from "@/views/preview/profile-card";
import UnavailablePage from "@/views/preview/unavailable-page";
import { renderToString } from "react-dom/server";

type Content = {
  title: string;
  description: string;
  card: React.ReactElement;
};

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

function fillShell({ title, description, card }: Content) {
  const html = renderToString(card);
  const setContent = (content: string) => ({
    element: (element: RewrittenElement) => {
      element.setAttribute("content", content);
    },
  });
  return new HTMLRewriter()
    .on("title", { element: (element) => element.setInnerContent(title) })
    .on('meta[name="description"]', setContent(description))
    .on('meta[property="og:title"]', setContent(title))
    .on('meta[property="og:description"]', setContent(description))
    .on('meta[name="twitter:title"]', setContent(title))
    .on('meta[name="twitter:description"]', setContent(description))
    .on(`#${PAGE_CARD_ID}`, {
      element: (element) => element.setInnerContent(html, { html: true }),
    });
}

function keepForOwner(rewriter: HTMLRewriter, page: Page) {
  const json = JSON.stringify(page).replaceAll("<", String.raw`\u003c`);
  const data = `<script type="application/json" id="${SERVED_PAGE_ID}">${json}</script>`;
  return rewriter.on("body", {
    element: (element) => element.append(data, { html: true }),
  });
}

function stripForVisitors(rewriter: HTMLRewriter) {
  return rewriter.on('script, link[as="script"], header', {
    element: (element) => element.remove(),
  });
}

function send(shell: Response, rewriter: HTMLRewriter, status: number) {
  return new Response(rewriter.transform(shell).body, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-cache",
    },
  });
}

export function sendPage(shell: Response, page: Page, isOwner: boolean) {
  const card = <ProfileCard {...page} />;
  const filled = fillShell({ ...describePage(page), card });
  return send(
    shell,
    isOwner ? keepForOwner(filled, page) : stripForVisitors(filled),
    200,
  );
}

export function sendMissing(shell: Response) {
  return send(shell, stripForVisitors(new HTMLRewriter()), 404);
}

export function sendUnavailable(shell: Response, handle: string) {
  const filled = fillShell({
    title: `Page unavailable | ${SITE_NAME}`,
    description: "This page can’t load right now. Try again in a moment.",
    card: <UnavailablePage path={publicPath(handle)} />,
  });
  return send(shell, stripForVisitors(filled), 503);
}
