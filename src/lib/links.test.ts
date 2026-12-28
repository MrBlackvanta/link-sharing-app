import { platforms, type PlatformId } from "@/data";
import { describe, expect, it } from "vite-plus/test";
import {
  MAX_LINKS,
  nextPlatform,
  withChangedLink,
  withMovedLink,
  withNewLink,
  withoutLink,
} from "./links";

function toLinks(ids: PlatformId[]) {
  return ids.map((platform, index) => ({
    id: `link-${index}`,
    platform,
    url: `https://example.com/${index}`,
  }));
}

const everyPlatform = platforms.map(({ id }) => id);

describe("nextPlatform", () => {
  it.each<[PlatformId[], PlatformId]>([
    [[], "github"],
    [["github"], "frontend-mentor"],
    [["frontend-mentor"], "github"],
    [["github", "twitter"], "frontend-mentor"],
    [everyPlatform.slice(0, -1), "stack-overflow"],
    [everyPlatform, "github"],
  ])("after %j offers %s", (used, expected) => {
    expect(nextPlatform(toLinks(used))).toBe(expected);
  });
});

describe("editing the list", () => {
  it("adds an empty link at the end", () => {
    const links = toLinks(["github"]);

    expect(withNewLink(links, "new")).toEqual([
      ...links,
      { id: "new", platform: "frontend-mentor", url: "" },
    ]);
  });

  it("stops at the limit", () => {
    const almostFull = toLinks(
      Array.from({ length: MAX_LINKS - 1 }, () => "github"),
    );
    const full = withNewLink(almostFull, "last");

    expect(full).toHaveLength(MAX_LINKS);
    expect(withNewLink(full, "one too many")).toBe(full);
  });

  it("removes only the link asked for, keeping the order", () => {
    const links = toLinks(["github", "youtube", "linkedin"]);

    expect(withoutLink(links, "link-1")).toEqual([links[0], links[2]]);
    expect(withoutLink(links, "missing")).toEqual(links);
  });

  it("moves a link, and leaves the list alone when there is nothing to move", () => {
    const links = toLinks(["github", "youtube", "linkedin"]);

    expect(withMovedLink(links, "link-0", 2)).toEqual([
      links[1],
      links[2],
      links[0],
    ]);
    expect(withMovedLink(links, "link-1", 1)).toBe(links);
    expect(withMovedLink(links, "missing", 0)).toBe(links);
  });

  it("changes one field of one link and leaves the rest alone", () => {
    const links = toLinks(["github", "youtube"]);

    const changed = withChangedLink(links, "link-1", { platform: "gitlab" });

    expect(changed).toEqual([links[0], { ...links[1], platform: "gitlab" }]);
    expect(changed[0]).toBe(links[0]);
  });
});
