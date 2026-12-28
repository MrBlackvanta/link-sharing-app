"use client";

import { useId, useTransition } from "react";

type LeaveDialogProps = {
  ref: React.RefObject<HTMLDialogElement | null>;
  title: string;
  description: string;
  confirmLabel: string;
  pendingLabel: string;
  onConfirm: () => Promise<void>;
};

export default function LeaveDialog({
  ref,
  title,
  description,
  confirmLabel,
  pendingLabel,
  onConfirm,
}: LeaveDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const [isPending, startTransition] = useTransition();

  const close = () => ref.current?.close();

  function confirm() {
    if (isPending || !ref.current?.open) return;
    startTransition(async () => {
      await onConfirm();
      close();
    });
  }

  return (
    <dialog
      ref={ref}
      closedby="any"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className="v-dialog"
    >
      <h2 id={titleId} className="text-title-sm">
        {title}
      </h2>
      <p id={descriptionId} className="mt-2 text-grey">
        {description}
      </p>
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:justify-end">
        <button type="button" onClick={close} className="v-btn-secondary">
          Cancel
        </button>
        <button
          type="button"
          aria-disabled={isPending || undefined}
          onClick={confirm}
          className="v-btn-danger aria-disabled:cursor-progress"
        >
          {isPending ? pendingLabel : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
