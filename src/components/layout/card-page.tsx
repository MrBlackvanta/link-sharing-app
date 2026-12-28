import { Logo } from "@/components/icons";

type CardPageProps = React.PropsWithChildren<{ logo?: React.ReactNode }>;

export default function CardPage({
  logo = <Logo className="w-auto" />,
  children,
}: CardPageProps) {
  return (
    <div className="flex grow flex-col gap-16 bg-white p-8 sm:items-center sm:justify-center sm:gap-12.75 sm:bg-transparent">
      <header>{logo}</header>
      <main className="space-y-10 sm:w-119 sm:rounded-card sm:bg-white sm:p-10">
        {children}
      </main>
    </div>
  );
}
