import Link from "next/link";

type AccountSwitchProps = {
  question: string;
  answer: string;
  href: string;
};

export default function AccountSwitch({
  question,
  answer,
  href,
}: AccountSwitchProps) {
  return (
    <p className="text-center text-grey">
      {question}{" "}
      <Link
        href={href}
        className="mx-auto w-fit text-purple underline underline-offset-4 hover:no-underline max-sm:block"
      >
        {answer}
      </Link>
    </p>
  );
}
