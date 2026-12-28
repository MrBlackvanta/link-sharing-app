import Link from "next/link";
import ShareButton from "./share-button";

export default function PreviewHeader() {
  return (
    <header className="mx-auto w-full max-w-360 md:p-6">
      <div className="flex justify-between gap-4 rounded-card bg-white py-4 pr-4 pl-6">
        <Link
          href="/"
          className="v-btn-secondary flex-1 px-3 md:flex-none md:px-6.5"
        >
          Back to Editor
        </Link>
        <ShareButton />
      </div>
    </header>
  );
}
