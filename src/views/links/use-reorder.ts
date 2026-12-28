import { platformById } from "@/data";
import {
  moveActive,
  movedIndex,
  revealGliding,
  scrollGliding,
  type ProfileLink,
} from "@/lib";
import { moveLink } from "@/store";
import { useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { followPointer } from "./pointer-drag";

type Session = { id: string } & (
  | { mode: "lifted"; origin: number }
  | { mode: "dragging"; to: number; slotHeight: number }
);

export type Reorder = ReturnType<typeof useReorder>;

export function useReorder(
  links: ProfileLink[],
  listRef: RefObject<HTMLOListElement | null>,
) {
  const [session, setSession] = useState<Session | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const hasJustDragged = useRef(false);
  const current = links.findIndex(({ id }) => id === session?.id);

  function announce(index: number, happened: string, position: number) {
    const { name } = platformById[links[index].platform];
    setAnnouncement(
      `${name} link ${happened}. Position ${position + 1} of ${links.length}.`,
    );
  }

  function lift(index: number) {
    setSession({ id: links[index].id, mode: "lifted", origin: index });
    announce(index, "picked up", index);
  }

  function drop() {
    if (session?.mode !== "lifted") return;
    setSession(null);
    announce(current, "dropped", current);
  }

  function toggleLift(event: React.MouseEvent, index: number) {
    const isFromPointer = event.detail > 0;
    if (isFromPointer && hasJustDragged.current) return;
    if (index === current) drop();
    else lift(index);
  }

  function moveTo(target: number) {
    if (target === current) return;
    flushSync(() => {
      moveLink(links[current].id, target);
      announce(current, "moved", target);
    });
  }

  function stepUnderPointer(step: -1 | 1) {
    const target = current + step;
    if (target < 0 || target >= links.length) return;
    const card = cardAt(current);
    const before = card.offsetTop;
    moveTo(target);
    scrollGliding(card.closest("[data-stage]")!, card.offsetTop - before);
  }

  function putBack(id: string, origin: number) {
    flushSync(() => {
      setSession(null);
      moveLink(id, origin);
      announce(current, "put back", origin);
    });
    cardAt(origin).querySelector("button")?.focus();
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    const { key, repeat } = event;
    if (key === "Enter" && repeat) event.preventDefault();
    if (session?.mode !== "lifted") return;

    if (key === "Escape") {
      event.preventDefault();
      putBack(session.id, session.origin);
      return;
    }
    const target = moveActive(key, current, links.length);
    if (target === null) return;
    event.preventDefault();
    moveTo(target);
    revealGliding(cardAt(target));
  }

  function startDrag(event: React.PointerEvent<HTMLElement>, index: number) {
    hasJustDragged.current = false;
    if (!event.isPrimary || event.button !== 0) return;
    const { id } = links[index];

    followPointer({
      down: event.nativeEvent,
      handle: event.currentTarget,
      cards: cards(),
      from: index,
      onStart(slotHeight) {
        hasJustDragged.current = true;
        flushSync(() => {
          setSession({ id, mode: "dragging", to: index, slotHeight });
          announce(index, "picked up", index);
        });
      },
      onMove(to) {
        setSession((previous) =>
          previous?.mode === "dragging" ? { ...previous, to } : previous,
        );
        announce(index, "moved", to);
      },
      onDrop(to) {
        flushSync(() => {
          setSession(null);
          moveLink(id, to);
          announce(index, "dropped", to);
        });
      },
      onCancel() {
        flushSync(() => {
          setSession(null);
          announce(index, "put back", index);
        });
        revealGliding(cardAt(index));
      },
    });
  }

  function cards() {
    return Array.from(listRef.current!.children) as HTMLElement[];
  }

  function cardAt(index: number) {
    return cards()[index];
  }

  function placeOf(index: number) {
    if (session?.mode !== "dragging") return { index, shift: 0 };
    const shown = movedIndex(index, current, session.to);
    const shift = index === current ? 0 : (shown - index) * session.slotHeight;
    return { index: shown, shift };
  }

  const order = links.map(({ id }) => id);
  if (session?.mode === "dragging") order.push(`to ${session.to}`);

  return {
    announcement,
    arrangement: order.join(),
    modeOf: (id: string) => (id === session?.id ? session.mode : undefined),
    placeOf,
    toggleLift,
    drop,
    stepUnderPointer,
    handleKeyDown,
    startDrag,
  };
}
