"use client";

import { LinkIcon, ProfileIcon, SaveIcon } from "@/components/icons";
import { AnimateChanges } from "@/components/motion";
import { move } from "@/lib";
import { useToast, type ToastKind } from "@/store";
import { useRef } from "react";

type Notice = { Icon: typeof LinkIcon; message: string };

const notices: Record<ToastKind, Notice> = {
  saved: {
    Icon: SaveIcon,
    message: "Your changes have been successfully saved!",
  },
  "save-failed": {
    Icon: SaveIcon,
    message: "Couldn’t save. This browser is blocking storage.",
  },
  "save-first": {
    Icon: SaveIcon,
    message: "You have unsaved changes. Save them in the editor, then share.",
  },
  "nothing-to-share": {
    Icon: LinkIcon,
    message: "There’s nothing to share yet. Add your name or a link first.",
  },
  "link-copied": {
    Icon: LinkIcon,
    message: "The link has been copied to your clipboard!",
  },
  "copy-failed": {
    Icon: LinkIcon,
    message: "Couldn’t copy the link. You can find it in Profile Details.",
  },
  "login-failed": {
    Icon: ProfileIcon,
    message: "Couldn’t log you in. Please try again in a moment.",
  },
  "account-failed": {
    Icon: ProfileIcon,
    message: "Couldn’t create your account. Please try again in a moment.",
  },
  "too-many-tries": {
    Icon: ProfileIcon,
    message: "Too many tries. Wait a while, then try again.",
  },
  "account-first": {
    Icon: ProfileIcon,
    message: "Create an account to get a link you can share.",
  },
  "draft-kept": {
    Icon: SaveIcon,
    message: "Save this page, or reload to open your account’s.",
  },
  "save-not-sent": {
    Icon: SaveIcon,
    message: "Couldn’t save. Check your connection.",
  },
  "saved-here-only": {
    Icon: SaveIcon,
    message: "Saved in this browser only. Log in to publish it.",
  },
  "logged-out": {
    Icon: ProfileIcon,
    message: "You’re logged out.",
  },
  "logout-failed": {
    Icon: ProfileIcon,
    message: "Couldn’t log you out. Check your connection.",
  },
  "account-deleted": {
    Icon: ProfileIcon,
    message: "Your account and your page are gone.",
  },
  "delete-failed": {
    Icon: ProfileIcon,
    message: "Couldn’t delete it. Check your connection.",
  },
};

function rise(toast: HTMLElement) {
  move(toast, { opacity: [0, 1], translate: ["0 16px", "0 0"] });
}

export default function Toast() {
  const toast = useToast();
  const notice = toast && notices[toast.kind];
  const ref = useRef<HTMLOutputElement>(null);

  return (
    <AnimateChanges
      container={ref}
      watch={toast?.id}
      onEnter={rise}
      exit={{ translate: "0 8px" }}
    >
      <output
        ref={ref}
        className="pointer-events-none fixed inset-x-4 bottom-10 z-30 flex justify-center max-md:in-has-data-save-bar:bottom-28"
      >
        {notice && (
          <span
            key={toast.id}
            className="flex items-center gap-2 rounded-card bg-dark-grey px-6 py-4 font-semibold text-light-grey shadow-float forced-colors:border"
          >
            <notice.Icon className="size-5 shrink-0 text-grey" />
            {notice.message}
          </span>
        )}
      </output>
    </AnimateChanges>
  );
}
