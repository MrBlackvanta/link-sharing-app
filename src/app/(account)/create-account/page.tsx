import { PageStage } from "@/components/motion";
import { PageIntro } from "@/components/ui";
import { SITE_NAME } from "@/data";
import { pageMetadata } from "@/lib";
import { AccountSwitch, CreateAccountForm } from "@/views/account";

export const metadata = pageMetadata({
  title: `Create account | ${SITE_NAME}`,
  description: `Create a ${SITE_NAME} account to put all your links on one page and share it.`,
  path: "/create-account",
});

export default function CreateAccountPage() {
  return (
    <PageStage axis="x" className="space-y-10">
      <PageIntro
        title="Create account"
        description="Let’s get you started sharing your links!"
      />
      <div className="space-y-6">
        <CreateAccountForm />
        <AccountSwitch
          question="Already have an account?"
          answer="Login"
          href="/login"
        />
      </div>
    </PageStage>
  );
}
