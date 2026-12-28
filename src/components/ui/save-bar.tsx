type SaveBarProps = {
  isDisabled?: boolean;
  isPending?: boolean;
};

export default function SaveBar({
  isDisabled = false,
  isPending = false,
}: SaveBarProps) {
  return (
    <div
      data-save-bar
      className="bottom-0 rounded-b-card border-t border-line bg-white p-4 md:px-10 md:py-6 roomy:sticky"
    >
      <button
        type="submit"
        aria-disabled={isDisabled || isPending || undefined}
        aria-busy={isPending || undefined}
        className="ml-auto v-btn-primary w-full aria-busy:cursor-progress aria-disabled:cursor-not-allowed aria-disabled:not-aria-busy:opacity-25 in-data-restoring-links:aria-disabled:opacity-100 md:w-auto"
      >
        {isPending ? "Saving…" : "Save"}
      </button>
    </div>
  );
}
