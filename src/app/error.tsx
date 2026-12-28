"use client";

import { CardPage } from "@/components/layout";
import { PageIntro } from "@/components/ui";

type PageErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function PageError({ reset }: PageErrorProps) {
  return (
    <CardPage>
      <PageIntro
        title="Something went wrong"
        description="We couldn’t show this screen. Your changes are still here, so try again before you reload."
      />
      <button type="button" onClick={reset} className="v-btn-primary w-full">
        Try again
      </button>
    </CardPage>
  );
}
