import { useId } from "react";

type TextFieldProps = Omit<React.ComponentProps<"input">, "className"> & {
  label: string;
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
};

export default function TextField({ label, Icon, ...props }: TextFieldProps) {
  const inputId = useId();

  return (
    <div>
      <label htmlFor={inputId} className="block text-caption">
        {label}
      </label>
      <div className="relative mt-1">
        <Icon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-grey" />
        <input
          id={inputId}
          className="v-field pl-10.75 placeholder:text-grey"
          {...props}
        />
      </div>
    </div>
  );
}
