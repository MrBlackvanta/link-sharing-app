import { EmailIcon } from "@/components/icons";
import { MAX_EMAIL_LENGTH } from "@/lib";
import type { AccountFieldProps } from "./account-form";

export const emailField: AccountFieldProps = {
  name: "email",
  label: "Email address",
  placeholder: "e.g. alex@email.com",
  autoComplete: "username",
  autoCorrect: "off",
  inputMode: "email",
  maxLength: MAX_EMAIL_LENGTH,
  Icon: EmailIcon,
};
