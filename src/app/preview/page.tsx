import { SITE_NAME } from "@/data";
import { pageMetadata } from "@/lib";
import { Preview, PreviewHeader } from "@/views/preview";

export const metadata = pageMetadata({
  title: `Preview | ${SITE_NAME}`,
  description:
    "See your page the way visitors will, then copy its link and share it.",
  path: "/preview",
});

export default function PreviewPage() {
  return (
    <div className="relative isolate flex grow flex-col">
      <div className="absolute inset-x-0 top-0 -z-10 hidden h-89.25 rounded-b-band bg-purple md:block" />
      <PreviewHeader />
      <main className="mx-auto w-59.25 pt-15 pb-16 md:w-87.25 md:pt-25.5 lg:pt-20.5">
        <div className="md:rounded-profile md:bg-white md:px-14 md:py-12 md:shadow-float">
          <Preview />
        </div>
      </main>
    </div>
  );
}
