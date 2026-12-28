import { FallingBand, PageStage } from "@/components/motion";
import { PAGE_CARD_ID } from "@/data";
import PreviewHeader from "./preview-header";

export default function PageFrame({ children }: React.PropsWithChildren) {
  return (
    <div className="relative isolate flex grow flex-col">
      <FallingBand className="absolute inset-x-0 top-0 -z-10 hidden h-89.25 rounded-b-band bg-purple md:block" />
      <PageStage axis="y" className="flex grow flex-col">
        <PreviewHeader />
        <main className="mx-auto w-59.25 pt-15 pb-16 md:w-87.25 md:pt-25.5 lg:pt-20.5">
          <div
            id={PAGE_CARD_ID}
            className="md:rounded-profile md:bg-white md:px-14 md:py-12 md:shadow-float"
          >
            {children}
          </div>
        </main>
      </PageStage>
    </div>
  );
}
