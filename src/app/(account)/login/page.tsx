import { PageStage } from "@/components/motion";
import { PageIntro } from "@/components/ui";
import { SITE_NAME } from "@/data";
import { pageMetadata } from "@/lib";
import { AccountSwitch, LoginForm } from "@/views/account";

export const metadata = pageMetadata({
  title: `Login | ${SITE_NAME}`,
  description: `Log in to ${SITE_NAME} to get back to your links and the page you share.`,
  path: "/login",
});

export default function LoginPage() {
  return (
    <PageStage axis="x" className="space-y-10">
      <PageIntro
        title="Login"
        description="Add your details below to get back into the app"
      />
      <div className="space-y-6">
        <LoginForm />
        <AccountSwitch
          question="Don’t have an account?"
          answer="Create account"
          href="/create-account"
        />
      </div>
    </PageStage>
  );
}
