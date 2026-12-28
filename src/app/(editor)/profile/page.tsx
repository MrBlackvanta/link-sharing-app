import { PageIntro } from "@/components/ui";
import { SITE_NAME } from "@/data";
import { pageMetadata } from "@/lib";

export const metadata = pageMetadata({
  title: `Profile Details | ${SITE_NAME}`,
  description:
    "Add your photo, name and email so people know whose links they are looking at.",
  path: "/profile",
});

export default function ProfilePage() {
  return (
    <div className="flex grow flex-col gap-10 p-6 md:p-10">
      <PageIntro
        title="Profile Details"
        description="Add your details to create a personal touch to your profile."
      />
    </div>
  );
}
