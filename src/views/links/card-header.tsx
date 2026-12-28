import { ChevronDownIcon, DragHandleIcon } from "@/components/icons";
import { useEffect, useEffectEvent, useRef } from "react";
import type { Reorder } from "./use-reorder";

export const REORDER_HINT_ID = "reorder-hint";

type CardHeaderProps = {
  headingId: string;
  index: number;
  position: number;
  count: number;
  reorder: Reorder;
  isLifted: boolean;
  onRemove: () => void;
};

export default function CardHeader({
  headingId,
  index,
  position,
  count,
  reorder,
  isLifted,
  onRemove,
}: CardHeaderProps) {
  const headerRef = useRef<HTMLDivElement>(null);
  const drop = useEffectEvent(reorder.drop);

  useEffect(() => {
    if (!isLifted) return;
    function dropWhenLeaving({ target }: Event) {
      if (!headerRef.current?.contains(target as Node)) drop();
    }
    document.addEventListener("pointerdown", dropWhenLeaving);
    document.addEventListener("focusin", dropWhenLeaving);
    return () => {
      document.removeEventListener("pointerdown", dropWhenLeaving);
      document.removeEventListener("focusin", dropWhenLeaving);
    };
  }, [isLifted]);

  return (
    <div ref={headerRef} className="flex h-6 items-center gap-2 text-grey">
      {count > 1 ? (
        <button
          type="button"
          aria-label={`Reorder link #${position}`}
          aria-pressed={isLifted}
          aria-describedby={REORDER_HINT_ID}
          onClick={(event) => reorder.toggleLift(event, index)}
          onPointerDown={(event) => reorder.startDrag(event, index)}
          onKeyDown={reorder.handleKeyDown}
          className="relative -mx-1.5 grid size-6 cursor-grab touch-none place-items-center rounded-control select-none [-webkit-touch-callout:none] after:absolute after:-inset-2.5 hover:text-purple active:cursor-grabbing aria-pressed:text-purple"
        >
          <DragHandleIcon />
        </button>
      ) : (
        <DragHandleIcon />
      )}
      <h2 id={headingId} className="grow font-bold">
        Link #{position}
      </h2>
      {isLifted ? (
        <>
          <MoveButton
            label={`Move link #${position} up`}
            isAtEnd={index === 0}
            onClick={() => reorder.stepUnderPointer(-1)}
            onKeyDown={reorder.handleKeyDown}
            iconClassName="rotate-180"
          />
          <MoveButton
            label={`Move link #${position} down`}
            isAtEnd={index === count - 1}
            onClick={() => reorder.stepUnderPointer(1)}
            onKeyDown={reorder.handleKeyDown}
          />
        </>
      ) : (
        <button
          type="button"
          data-remove
          onClick={(event) => {
            if (event.detail < 2) onRemove();
          }}
          className="hover:text-purple"
        >
          Remove<span className="sr-only"> link #{position}</span>
        </button>
      )}
    </div>
  );
}

type MoveButtonProps = {
  label: string;
  isAtEnd: boolean;
  onClick: () => void;
  onKeyDown: (event: React.KeyboardEvent) => void;
  iconClassName?: string;
};

function MoveButton({
  label,
  isAtEnd,
  onClick,
  onKeyDown,
  iconClassName,
}: MoveButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={isAtEnd || undefined}
      onClick={onClick}
      onKeyDown={onKeyDown}
      className="grid size-8 place-items-center rounded-control text-purple hover:bg-light-purple aria-disabled:cursor-not-allowed aria-disabled:opacity-25"
    >
      <ChevronDownIcon className={iconClassName} />
    </button>
  );
}
