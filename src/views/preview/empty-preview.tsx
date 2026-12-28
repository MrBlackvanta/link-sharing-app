export default function EmptyPreview() {
  return (
    <>
      <div className="space-y-2 text-center restoring:hidden">
        <h1 className="text-title-sm">Your page is empty</h1>
        <p className="text-grey">
          Add your name or a link in the editor to see it here.
        </p>
      </div>
      <div
        aria-hidden="true"
        className="hidden flex-col items-center *:rounded-full *:bg-skeleton restoring:flex"
      >
        <div className="size-26" />
        <div className="mt-9.25 h-6 w-43" />
        <div className="mt-6 h-4 w-35" />
      </div>
    </>
  );
}
