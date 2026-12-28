import Link from "next/link";

export default function MissingPage() {
  return (
    <div className="space-y-6 text-center">
      <div className="space-y-2">
        <h1 className="text-title-sm">There’s no page here</h1>
        <p className="text-grey">
          The address may have a typo, or its owner took the page down.
        </p>
      </div>
      <Link href="/" className="v-btn-primary">
        Make your own page
      </Link>
    </div>
  );
}
