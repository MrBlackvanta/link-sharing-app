import Link from "next/link";
import Notice from "./notice";

export default function MissingPage() {
  return (
    <Notice
      title="There’s no page here"
      description="The address may have a typo, or its owner took the page down."
    >
      <Link href="/" className="v-btn-primary">
        Make your own page
      </Link>
    </Notice>
  );
}
