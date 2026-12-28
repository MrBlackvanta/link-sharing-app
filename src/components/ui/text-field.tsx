import { useId } from "react";

type TextFieldProps = Omit<React.ComponentProps<"input">, "className"> & {
  label: string;
  error?: string;
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
};

export default function TextField({
  label,
  error,
  Icon,
  ...props
}: TextFieldProps) {
  const inputId = useId();
  const errorId = useId();

  return (
    <div className="relative">
      <label htmlFor={inputId} className="block text-caption">
        {label}
      </label>
      <div className="relative mt-1">
        <Icon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-grey" />
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="v-field pl-10.75 placeholder:text-grey md:aria-invalid:pr-37"
          {...props}
        />
      </div>
      {error && (
        <p
          id={errorId}
          className="pointer-events-none absolute top-0 right-0 text-caption text-red md:top-9.25 md:right-4"
        >
          {error}
        </p>
      )}
    </div>
  );
}
