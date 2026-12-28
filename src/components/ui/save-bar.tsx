export default function SaveBar({
  isDisabled = false,
}: {
  isDisabled?: boolean;
}) {
  return (
    <div
      data-save-bar
      className="bottom-0 rounded-b-card border-t border-line bg-white p-4 md:px-10 md:py-6 roomy:sticky"
    >
      <button
        type="submit"
        aria-disabled={isDisabled || undefined}
        className="ml-auto v-btn-primary w-full aria-disabled:cursor-not-allowed aria-disabled:opacity-25 in-data-restoring-links:aria-disabled:opacity-100 md:w-auto"
      >
        Save
      </button>
    </div>
  );
}
