"use client";

import { AnimateChanges } from "@/components/motion";
import { crossFadeIn, publicPath, type Account } from "@/lib";
import {
  deleteAccount,
  logOut,
  showToast,
  useAccount,
  useHasUnsavedChanges,
} from "@/store";
import Link from "next/link";
import { useId, useRef, useTransition } from "react";
import LeaveDialog from "./leave-dialog";

export default function AccountCard() {
  const account = useAccount();
  const hasUnsavedChanges = useHasUnsavedChanges();
  const titleId = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  const logoutRef = useRef<HTMLDialogElement>(null);
  const removalRef = useRef<HTMLDialogElement>(null);
  const [isLeaving, startTransition] = useTransition();

  async function leave() {
    showToast(await logOut());
  }

  function askToLeave() {
    if (isLeaving) return;
    if (hasUnsavedChanges) logoutRef.current?.showModal();
    else startTransition(leave);
  }

  return (
    <section
      aria-labelledby={titleId}
      className="v-field-row space-y-4 rounded-card bg-light-grey p-5 md:space-y-0"
    >
      <h2 id={titleId} className="text-grey">
        Account
      </h2>
      <div className="in-data-restoring-account:invisible">
        <AnimateChanges
          container={contentRef}
          watch={account?.email}
          onEnter={crossFadeIn}
        >
          <div
            ref={contentRef}
            className="flex min-h-29.5 flex-col items-start justify-between gap-4"
          >
            {account ? (
              <LoggedIn
                {...account}
                isLeaving={isLeaving}
                onLogOut={askToLeave}
                onDelete={() => removalRef.current?.showModal()}
              />
            ) : (
              <LoggedOut />
            )}
          </div>
        </AnimateChanges>
        <LeaveDialog
          ref={logoutRef}
          title="Log out without saving?"
          description="You have changes that aren’t saved yet. Logging out drops them."
          confirmLabel="Log out"
          pendingLabel="Logging out…"
          onConfirm={leave}
        />
        <LeaveDialog
          ref={removalRef}
          title="Delete your account?"
          description="Your page and its link will stop working for everyone, right away. You can’t undo this."
          confirmLabel="Delete account"
          pendingLabel="Deleting…"
          onConfirm={async () => showToast(await deleteAccount())}
        />
      </div>
    </section>
  );
}

function LoggedOut() {
  return (
    <>
      <p className="text-grey">
        Your page is saved in this browser only. Log in to keep it in your
        account and get a link you can share.
      </p>
      <Link href="/login" className="v-btn-secondary">
        Login
      </Link>
    </>
  );
}

type LoggedInProps = Account & {
  isLeaving: boolean;
  onLogOut: () => void;
  onDelete: () => void;
};

function LoggedIn({
  email,
  handle,
  isLeaving,
  onLogOut,
  onDelete,
}: LoggedInProps) {
  return (
    <>
      <div className="w-full space-y-1 wrap-anywhere">
        <p>{email}</p>
        {handle && (
          <a
            href={publicPath(handle)}
            className="text-purple underline underline-offset-4 hover:no-underline"
          >
            {publicPath(handle)}
          </a>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <button
          type="button"
          aria-disabled={isLeaving || undefined}
          onClick={onLogOut}
          className="v-btn-secondary aria-disabled:cursor-progress"
        >
          Log out
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="text-red hover:underline hover:underline-offset-4"
        >
          Delete account
        </button>
      </div>
    </>
  );
}
