import { Logo } from "@/components/icons";
import Link from "next/link";

export default function AccountLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex grow flex-col gap-16 bg-white p-8 sm:items-center sm:justify-center sm:gap-12.75 sm:bg-transparent">
      <header>
        <Link href="/" className="block w-fit rounded-control">
          <Logo className="w-auto" />
        </Link>
      </header>
      <main className="space-y-10 sm:w-119 sm:rounded-card sm:bg-white sm:p-10">
        {children}
      </main>
    </div>
  );
}
