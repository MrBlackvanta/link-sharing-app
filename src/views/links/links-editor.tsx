"use client";

import { AnimateChanges } from "@/components/motion";
import { fadeIn, linkProblem, MAX_LINKS, move, type ProfileLink } from "@/lib";
import { addLink, removeLink, useDraft } from "@/store";
import { useId, useRef } from "react";
import { flushSync } from "react-dom";
import { REORDER_HINT_ID } from "./card-header";
import EmptyLinks from "./empty-links";
import LinkCard from "./link-card";
import { useReorder } from "./use-reorder";

type LinksEditorProps = {
  rejected: ProfileLink[];
};

function showEmpty(element: HTMLElement) {
  if (!element.matches("ol")) fadeIn(element);
}

export default function LinksEditor({ rejected }: LinksEditorProps) {
  const { links } = useDraft();
  const limitId = useId();
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const reorder = useReorder(links, listRef);
  const isFull = links.length >= MAX_LINKS;

  function addAndFocus() {
    if (isFull) return;
    flushSync(addLink);
    const card = listRef.current!.lastElementChild!;
    card.querySelector<HTMLElement>('[role="combobox"]')!.focus();
    move(card, { opacity: [0, 1], translate: ["0 -16px", "0 0"] });
  }

  function removeAndFocus(id: string, index: number) {
    flushSync(() => removeLink(id));
    const cards = listRef.current?.children;
    const neighbour = cards?.[Math.min(index, cards.length - 1)];
    const target =
      neighbour?.querySelector<HTMLElement>("[data-remove]") ??
      addButtonRef.current;
    target?.focus();
  }

  return (
    <AnimateChanges
      container={editorRef}
      watch={links.length === 0}
      onEnter={showEmpty}
    >
      <div ref={editorRef} className="flex grow flex-col gap-6">
        <div className="space-y-2">
          <button
            ref={addButtonRef}
            type="button"
            onClick={addAndFocus}
            aria-disabled={isFull || undefined}
            aria-describedby={isFull ? limitId : undefined}
            className="v-btn-secondary w-full aria-disabled:cursor-not-allowed aria-disabled:opacity-25"
          >
            + Add new link
          </button>
          {isFull && (
            <p id={limitId} className="text-center text-caption text-grey">
              You can add up to {MAX_LINKS} links.
            </p>
          )}
        </div>
        {links.length === 0 ? (
          <EmptyLinks />
        ) : (
          <AnimateChanges container={listRef} watch={reorder.arrangement}>
            <ol ref={listRef} className="space-y-6">
              {links.map((link, index) => (
                <LinkCard
                  key={link.id}
                  link={link}
                  index={index}
                  count={links.length}
                  reorder={reorder}
                  problem={
                    rejected.includes(link) ? linkProblem(link) : undefined
                  }
                  onRemove={() => removeAndFocus(link.id, index)}
                />
              ))}
            </ol>
          </AnimateChanges>
        )}
        <p id={REORDER_HINT_ID} hidden>
          Press Space to pick up the link, the arrow keys to move it, and Space
          again to drop it. Escape puts it back.
        </p>
        <p aria-live="assertive" aria-atomic="true" className="sr-only">
          {reorder.announcement}
        </p>
      </div>
    </AnimateChanges>
  );
}
