export default function EmptyLinks() {
  return (
    <div className="flex grow flex-col items-center justify-center gap-6 rounded-card bg-light-grey px-5 py-11.5 text-center in-data-restoring-links:invisible in-data-restoring-links:min-h-[calc(var(--saved-links)*15.75rem-1.5rem)] md:gap-10">
      <img
        src="/illustration-empty.svg"
        alt=""
        width="250"
        height="161"
        className="h-20 w-auto md:h-40"
      />
      <div className="max-w-122 space-y-6">
        <h2 className="text-title-sm md:text-title">Let’s get you started</h2>
        <p className="text-grey">
          Use the “Add new link” button to get started. Once you have more than
          one link, you can reorder and edit them. We’re here to help you share
          your profiles with everyone!
        </p>
      </div>
    </div>
  );
}
