import { useId } from "react";

type TextFieldProps = Omit<React.ComponentProps<"input">, "className"> & {
  label: string;
  error?: string;
  isRow?: boolean;
  Icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
};

export default function TextField({
  label,
  error,
  isRow,
  Icon,
  "aria-describedby": describedBy,
  ...props
}: TextFieldProps) {
  const inputId = useId();
  const errorId = useId();
  const descriptions = [describedBy, error && errorId].filter(Boolean);

  return (
    <div
      data-row={isRow || undefined}
      className="group/field data-row:v-field-row"
    >
      <label
        htmlFor={inputId}
        className="block text-caption md:group-data-row/field:text-body md:group-data-row/field:text-grey"
      >
        {label}
        {props.required && <span aria-hidden="true">*</span>}
      </label>
      <div className="relative mt-1 md:group-data-row/field:mt-0">
        {Icon && (
          <Icon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-grey" />
        )}
        <input
          id={inputId}
          data-with-icon={Icon ? true : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={descriptions.join(" ") || undefined}
          className="v-field placeholder:text-grey data-with-icon:pl-10.75 md:aria-invalid:pr-37"
          {...props}
        />
        {error && (
          <p
            id={errorId}
            className="pointer-events-none absolute -top-5.5 right-0 text-caption text-red md:top-3.75 md:right-4"
          >
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
