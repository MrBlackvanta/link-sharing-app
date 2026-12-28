"use client";

import { MAX_LINKS } from "@/lib";
import { addLink, removeLink, useDraft } from "@/store";
import { useId, useRef } from "react";
import { flushSync } from "react-dom";
import EmptyLinks from "./empty-links";
import LinkCard from "./link-card";

export default function LinksEditor() {
  const { links } = useDraft();
  const limitId = useId();
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const isFull = links.length >= MAX_LINKS;

  function addAndFocus() {
    if (isFull) return;
    flushSync(addLink);
    listRef.current?.lastElementChild
      ?.querySelector<HTMLElement>('[role="combobox"]')
      ?.focus();
  }

  function removeAndFocus(id: string, index: number) {
    flushSync(() => removeLink(id));
    const cards = listRef.current?.children;
    const neighbour = cards?.[Math.min(index, cards.length - 1)];
    const target =
      neighbour?.querySelector<HTMLElement>("button") ?? addButtonRef.current;
    target?.focus();
  }

  return (
    <div className="flex grow flex-col gap-6">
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
        <ol ref={listRef} className="space-y-6">
          {links.map((link, index) => (
            <LinkCard
              key={link.id}
              link={link}
              position={index + 1}
              onRemove={() => removeAndFocus(link.id, index)}
            />
          ))}
        </ol>
      )}
    </div>
  );
}
