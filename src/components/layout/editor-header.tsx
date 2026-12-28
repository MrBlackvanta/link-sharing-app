import { Logo, PreviewIcon } from "@/components/icons";
import Link from "next/link";
import EditorNav from "./editor-nav";

export default function EditorHeader() {
  return (
    <header className="flex items-center justify-between rounded-card bg-white py-4 pr-4 pl-6">
      <Logo
        preserveAspectRatio="xMinYMid slice"
        className="mr-5 size-8 md:mr-0 md:w-auto"
      />
      <EditorNav />
      <Link href="/preview" className="v-btn-secondary px-3.75 md:px-6.5">
        <PreviewIcon className="size-5 md:hidden" />
        <span className="sr-only md:not-sr-only">Preview</span>
      </Link>
    </header>
  );
}
