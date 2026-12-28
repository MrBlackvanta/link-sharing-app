import { EditorHeader } from "@/components/layout";
import { PageStage } from "@/components/motion";
import { EditorPhone } from "@/views/editor";

export default function EditorLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <PageStage
      axis="y"
      className="mx-auto flex w-full max-w-360 grow flex-col md:gap-6 md:p-6"
    >
      <EditorHeader />
      <div className="grid grow p-4 md:p-0 lg:grid-cols-[minmax(22.1875rem,1fr)_minmax(0,50.5rem)] lg:gap-6">
        <aside
          aria-label="Phone preview"
          className="hidden rounded-card bg-white p-6 lg:block"
        >
          <div className="top-12 grid h-[calc(100dvh-12.375rem)] min-h-157.75 place-items-center tall:sticky">
            <EditorPhone />
          </div>
        </aside>
        <main className="flex min-w-0 flex-col overflow-x-clip rounded-card bg-white">
          {children}
        </main>
      </div>
    </PageStage>
  );
}
