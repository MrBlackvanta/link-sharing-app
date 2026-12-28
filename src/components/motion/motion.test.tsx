import { finishAnimations, installLayout, played } from "@/test/animations";
import { installMatchMedia } from "@/test/media";
import { act, cleanup, render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import {
  AnimateChanges,
  FallingBand,
  PageStage,
  PageTracker,
  ResizingCard,
  startAnimatingChanges,
  TabMarker,
} from ".";
import { arriveAt } from "./shown-path";

vi.mock("next/navigation", () => ({ usePathname: vi.fn() }));

const HAS_CARD = "(min-width: 40rem)";

function movesOf(text: string) {
  return played
    .filter(({ element }) => element.textContent === text)
    .map(({ keyframes, options }) => ({
      translate: keyframes.translate,
      delay: options.delay,
    }));
}

function measure(boxOf: (element: Element) => DOMRect) {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
    function (this: Element) {
      return boxOf(this);
    },
  );
}

beforeEach(() => measure(() => new DOMRect(10, 20, 300, 400)));

function Site({ path }: { path: string }) {
  const isEditor = path === "/" || path === "/profile";
  return (
    <>
      {isEditor ? (
        <PageStage key="editor" axis="y" className="">
          <PageStage key={path} axis="x" className="">
            {path}
          </PageStage>
        </PageStage>
      ) : (
        <div key={path}>
          <FallingBand className="z-10" />
          <PageStage axis="y" className="">
            {path}
          </PageStage>
        </div>
      )}
      <PageTracker />
    </>
  );
}

async function openSite(path: string) {
  vi.mocked(usePathname).mockReturnValue(path);
  const { rerender } = render(<Site path={path} />);
  await act(async () => {});
  return async (next: string) => {
    vi.mocked(usePathname).mockReturnValue(next);
    await act(async () => rerender(<Site path={next} />));
  };
}

describe("moving between pages", () => {
  beforeEach(() => arriveAt("/elsewhere"));

  it("holds still on the first page", async () => {
    await openSite("/");

    expect(played).toEqual([]);
  });

  it("slides tabs the way they are ordered, and only their content", async () => {
    const goTo = await openSite("/");

    await goTo("/profile");
    expect(movesOf("/")).toEqual([
      { translate: ["0 0", "-24px 0"], delay: undefined },
    ]);
    expect(movesOf("/profile")).toEqual([
      { translate: ["24px 0", "0 0"], delay: 100 },
    ]);

    played.length = 0;
    await goTo("/");
    expect(movesOf("/profile")[0].translate).toEqual(["0 0", "24px 0"]);
    expect(movesOf("/")[0].translate).toEqual(["-24px 0", "0 0"]);
  });

  it("raises a page that opens over the editor, and lowers it on the way back", async () => {
    const goTo = await openSite("/");

    await goTo("/preview");
    expect(movesOf("/")).toEqual([
      { translate: ["0 0", "0 -24px"], delay: undefined },
    ]);
    expect(movesOf("/preview")).toEqual([
      { translate: ["0 24px", "0 0"], delay: 100 },
    ]);
    expect(movesOf("")).toEqual([
      { translate: ["0 -100%", "0 0"], delay: undefined },
    ]);

    played.length = 0;
    finishAnimations();
    await goTo("/");
    expect(movesOf("/preview")[0].translate).toEqual(["0 0", "0 24px"]);
    expect(movesOf("/")).toEqual([
      { translate: ["0 -24px", "0 0"], delay: 100 },
    ]);
    expect(movesOf("")[0].translate).toEqual(["0 0", "0 -100%"]);
    expect(document.querySelector(".z-10")!.parentElement).toHaveClass("-z-10");
  });

  it("leaves nothing behind once it is over", async () => {
    const goTo = await openSite("/");
    await goTo("/profile");
    expect(screen.getByText("/")).toBeInTheDocument();

    finishAnimations();

    expect(screen.queryByText("/")).not.toBeInTheDocument();
  });

  it("does not slide a page away when something else replaces it", async () => {
    const goTo = await openSite("/");
    await goTo("/preview");
    played.length = 0;

    await act(async () => cleanup());

    expect(played).toEqual([]);
  });

  it("holds still when the browser plays its own swipe", async () => {
    const goTo = await openSite("/");
    const swipe = Object.assign(new Event("popstate"), {
      hasUAVisualTransition: true,
    });

    window.dispatchEvent(swipe);
    await goTo("/preview");
    expect(played).toEqual([]);

    await goTo("/");
    expect(played).not.toEqual([]);
  });
});

describe("TabMarker", () => {
  function Tabs({ path }: { path: string }) {
    const lastBox = useRef<DOMRect>(null);
    return (
      <>
        <TabMarker key={path} lastBox={lastBox} className={path} />
        <PageTracker />
      </>
    );
  }

  it("jumps with the browser’s own swipe", () => {
    measure(
      ({ className }) => new DOMRect(className === "/" ? 578 : 716, 0, 121, 46),
    );
    vi.mocked(usePathname).mockReturnValue("/");
    const { rerender } = render(<Tabs path="/" />);
    window.dispatchEvent(
      Object.assign(new Event("popstate"), { hasUAVisualTransition: true }),
    );

    vi.mocked(usePathname).mockReturnValue("/profile");
    rerender(<Tabs path="/profile" />);

    expect(played).toEqual([]);
  });

  it("glides from the tab it left, size included", () => {
    measure(({ className }) =>
      className === "/"
        ? new DOMRect(578, 0, 121, 46)
        : new DOMRect(716, 0, 187, 46),
    );
    vi.mocked(usePathname).mockReturnValue("/");
    const { rerender } = render(<Tabs path="/" />);
    expect(played).toEqual([]);

    vi.mocked(usePathname).mockReturnValue("/profile");
    rerender(<Tabs path="/profile" />);

    expect(played.map(({ keyframes }) => keyframes)).toEqual([
      { left: ["-138px", "0px"], right: ["204px", "0px"] },
    ]);
  });
});

describe("ResizingCard", () => {
  function setUp(path: string) {
    let measure = () => {};
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          measure = callback;
        }
        observe = () => {};
        disconnect = () => {};
      },
    );
    const height = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get");
    height.mockReturnValue(482);
    const card = () => (
      <>
        <ResizingCard className="">form</ResizingCard>
        <PageTracker />
      </>
    );
    vi.mocked(usePathname).mockReturnValue(path);
    const { rerender } = render(card());
    measure();
    height.mockReturnValue(618);
    return (next: string) => {
      vi.mocked(usePathname).mockReturnValue(next);
      rerender(card());
    };
  }

  it("grows with the longer form", () => {
    installMatchMedia([HAS_CARD]);
    const goTo = setUp("/login");
    expect(played).toEqual([]);

    goTo("/create-account");

    expect(played.map(({ keyframes }) => keyframes)).toEqual([
      { height: ["482px", "618px"] },
    ]);
  });

  it("does not on a phone, where there is no card", () => {
    setUp("/login")("/create-account");

    expect(played).toEqual([]);
  });
});

describe("AnimateChanges", () => {
  const onEnter = vi.fn();

  function List({ items, watch = items }: { items: string; watch?: string }) {
    const ref = useRef<HTMLUListElement>(null);
    return (
      <AnimateChanges container={ref} watch={watch} onEnter={onEnter}>
        <ul ref={ref}>
          {items.split(" ").map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </AnimateChanges>
    );
  }

  beforeEach(() => {
    onEnter.mockClear();
    installLayout(64);
  });

  it("holds still until the saved page is back", () => {
    const { rerender } = render(<List items="a" />);

    rerender(<List items="a b" />);

    expect(onEnter).not.toHaveBeenCalled();
    startAnimatingChanges();
  });

  it("lets the new in, the old out, and moves the rest", () => {
    const { rerender } = render(<List items="a b c" />);
    const [a, b] = screen.getAllByRole("listitem");

    rerender(<List items="b c d" />);

    expect(onEnter.mock.calls).toEqual([[screen.getByText("d")]]);
    expect(
      played.map(({ element, keyframes }) => [
        element.textContent,
        keyframes.translate,
      ]),
    ).toEqual([
      ["b", ["0px 64px", "0 0"]],
      ["c", ["0px 64px", "0 0"]],
      ["a", ["0 0", "0 0"]],
    ]);
    expect(screen.getByText("b")).toBe(b);
    expect(a.closest("ul")).toBeNull();
  });

  it("ignores every change it was not asked to watch", () => {
    const { rerender } = render(<List items="a b" watch="same" />);

    rerender(<List items="b c" watch="same" />);

    expect(onEnter).not.toHaveBeenCalled();
    expect(played).toEqual([]);
  });
});
