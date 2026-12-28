import { finishAnimations, played } from "@/test/animations";
import { installMatchMedia } from "@/test/media";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import {
  glideFrom,
  leaveFrom,
  move,
  resizeFrom,
  revealGliding,
  scrollGliding,
  spotOf,
} from "./motion";

const REDUCED = "(prefers-reduced-motion: reduce)";

function add(html: string) {
  document.body.innerHTML = html;
  return document.querySelector<HTMLElement>("#it")!;
}

function placeAt(element: Element, top: number) {
  vi.spyOn(element, "getBoundingClientRect").mockReturnValue(
    new DOMRect(40, top, 700, 200),
  );
}

const layer = () =>
  document.querySelector<HTMLElement>("body > [inert], body > .fixed");

beforeEach(() => {
  document.body.innerHTML = "";
  Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
});

describe("move", () => {
  it("plays with the house easing for a quarter of a second", () => {
    const element = add("<p id='it'></p>");

    move(element, { opacity: [0, 1] });

    expect(played).toEqual([
      {
        element,
        keyframes: { opacity: [0, 1] },
        options: {
          duration: 250,
          easing: "cubic-bezier(0.2, 0, 0, 1)",
          fill: "backwards",
        },
      },
    ]);
  });

  it("does nothing for someone who asked for less motion", () => {
    installMatchMedia([REDUCED]);

    expect(move(add("<p id='it'></p>"), { opacity: [0, 1] })).toBeNull();
    expect(played).toEqual([]);
  });
});

describe("leaveFrom", () => {
  function leaveAfterRemoval(
    html: string,
    ...rest: Parameters<typeof leaveFrom> extends [unknown, unknown, ...infer R]
      ? R
      : never
  ) {
    const element = add(html);
    placeAt(element, 120);
    const spot = spotOf(element);
    element.remove();
    leaveFrom(element, spot, ...rest);
    return element;
  }

  it("fades the removed element where it stood, out of everyone’s way", () => {
    const element = leaveAfterRemoval("<p id='it'></p>", {
      translate: "0 8px",
    });

    expect(layer()).toContainElement(element);
    expect(layer()!.inert).toBe(true);
    expect(layer()).toHaveClass("pointer-events-none", "z-20");
    expect(element).toHaveStyle({
      position: "absolute",
      top: "120px",
      left: "40px",
      width: "700px",
      height: "200px",
    });
    expect(played[0].keyframes).toEqual({
      opacity: [1, 0],
      translate: ["0 0", "0 8px"],
    });
    expect(played[0].options).toMatchObject({
      duration: 150,
      fill: "forwards",
    });
  });

  it("takes the layer away when the fade ends", () => {
    leaveAfterRemoval("<p id='it'></p>");
    expect(layer()).toBeInTheDocument();

    finishAnimations();

    expect(layer()).not.toBeInTheDocument();
  });

  it("starts from the opacity it had, when it leaves halfway in", () => {
    leaveAfterRemoval("<p id='it' style='opacity: 0.4'></p>");

    expect(played[0].keyframes.opacity).toEqual([0.4, 0]);
  });

  it("keeps the scroll of the page and of the lists inside it", () => {
    Object.defineProperty(window, "scrollY", { value: 300 });
    const element = add("<div id='it'><ul data-scrolls></ul></div>");
    const list = element.querySelector("ul")!;
    list.scrollTop = 64;
    placeAt(element, -180);
    const spot = spotOf(element);
    element.remove();
    list.scrollTop = 0;

    leaveFrom(element, spot);

    expect(element).toHaveStyle({ top: "120px" });
    expect(layer()!.scrollTop).toBe(300);
    expect(list.scrollTop).toBe(64);
  });

  it("follows the page when told where it scrolled to", () => {
    Object.defineProperty(window, "scrollY", { value: 300 });
    leaveAfterRemoval("<p id='it'></p>", undefined, {
      scrolledTo: 0,
      layer: "-z-10",
    });

    expect(layer()!.scrollTop).toBe(0);
    expect(layer()).toHaveClass("-z-10");
  });

  it("never covers the save bar of its form", () => {
    const element = add(
      "<form><p id='it'></p><div data-save-bar></div></form>",
    );
    placeAt(document.querySelector("[data-save-bar]")!, 668);
    placeAt(element, 600);
    const spot = spotOf(element);
    element.remove();

    leaveFrom(element, spot);

    expect(layer()!.style.clipPath).toBe("inset(0px 0 100px)");
  });

  it("stays inside the list it scrolled in", () => {
    const element = add("<ul data-scrolls><li id='it'></li></ul>");
    placeAt(element.parentElement!, 100);
    const spot = spotOf(element);
    placeAt(element, 120);
    element.remove();

    leaveFrom(element, { ...spot, box: element.getBoundingClientRect() });

    expect(layer()!.style.clipPath).toBe("inset(100px 0 468px)");
  });

  it("leaves alone what is still on the page or was never seen", () => {
    const element = add("<p id='it'></p>");
    placeAt(element, 120);
    leaveFrom(element, spotOf(element));
    expect(element.parentElement).toBe(document.body);

    vi.spyOn(element, "getBoundingClientRect").mockReturnValue(new DOMRect());
    const unseen = spotOf(element);
    element.remove();
    leaveFrom(element, unseen);

    expect(layer()).toBeNull();
    expect(played).toEqual([]);
  });

  it("is gone at once for someone who asked for less motion", () => {
    installMatchMedia([REDUCED]);

    leaveAfterRemoval("<p id='it'></p>");

    expect(layer()).toBeNull();
  });
});

describe("gliding", () => {
  it("starts where the element was and ends where it is, on its own level", () => {
    const element = add("<p id='it' style='z-index: 20'></p>");
    placeAt(element, 372);
    const spot = spotOf(element);
    placeAt(element, 120);
    const glide = { id: "glide", cancel: vi.fn() };
    const fade = { id: "", cancel: vi.fn() };
    element.getAnimations = () => [glide, fade] as unknown as Animation[];

    glideFrom([[element, spot]]);

    expect(glide.cancel).toHaveBeenCalledOnce();
    expect(fade.cancel).not.toHaveBeenCalled();
    expect(played[0].keyframes).toEqual({
      translate: ["0px 252px", "0 0"],
      zIndex: ["20", "20"],
    });
    expect(played[0].options).toMatchObject({ id: "glide", composite: "add" });
  });

  it("leaves what did not move alone", () => {
    const element = add("<p id='it'></p>");
    placeAt(element, 120);

    glideFrom([[element, spotOf(element)]]);

    expect(played).toEqual([]);
  });

  it("scrolls to where the card will land, not to where it starts", () => {
    const element = add("<p id='it'></p>");
    placeAt(element, 372);
    const calls: string[] = [];
    element.getAnimations = () =>
      [
        { id: "glide", cancel: () => calls.push("settle") },
      ] as unknown as Animation[];
    element.scrollIntoView = () => {
      calls.push("scroll");
      placeAt(element, 120);
    };

    revealGliding(element);

    expect(calls.slice(0, 2)).toEqual(["settle", "scroll"]);
    expect(played[0].keyframes.translate).toEqual(["0px 252px", "0 0"]);
  });

  it("covers only the distance the page really scrolled", () => {
    const element = add("<p id='it'></p>");
    vi.spyOn(window, "scrollBy").mockImplementation(() => {
      Object.defineProperty(window, "scrollY", { value: 80 });
    });

    scrollGliding(element, 252);

    expect(window.scrollBy).toHaveBeenCalledWith(0, 252);
    expect(played[0].keyframes).toEqual({ translate: ["0 80px", "0 0"] });
    expect(played[0].options.composite).toBe("add");
  });

  it("grows from one height to the next", () => {
    const element = add("<p id='it'></p>");
    vi.spyOn(element, "offsetHeight", "get").mockReturnValue(618);

    resizeFrom(element, 482);

    expect(played[0].keyframes).toEqual({ height: ["482px", "618px"] });
  });
});
