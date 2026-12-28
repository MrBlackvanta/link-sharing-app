import { Logo } from "@/components/icons";
import { CardPage } from "@/components/layout";
import Link from "next/link";

export default function AccountLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <CardPage
      logo={
        <Link href="/" className="block w-fit rounded-control">
          <Logo className="w-auto" />
        </Link>
      }
    >
      {children}
    </CardPage>
  );
}
