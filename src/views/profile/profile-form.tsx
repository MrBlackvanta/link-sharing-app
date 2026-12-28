"use client";

import { TextField } from "@/components/ui";
import {
  MAX_EMAIL_LENGTH,
  MAX_NAME_LENGTH,
  profileProblems,
  trimmedProfile,
  type ProfileField,
  type ProfileProblems,
} from "@/lib";
import { changeProfile, useDraft } from "@/store";
import { AccountCard } from "@/views/account";
import { EditorForm } from "@/views/editor";
import { useState } from "react";
import PhotoPicker from "./photo-picker";
import { useEarlyTyping } from "./use-early-typing";

type FieldProps = Omit<React.ComponentProps<typeof TextField>, "name"> & {
  name: ProfileField;
};

const fields: FieldProps[] = [
  {
    name: "firstName",
    label: "First name",
    placeholder: "e.g. John",
    autoComplete: "given-name",
    maxLength: MAX_NAME_LENGTH,
    required: true,
  },
  {
    name: "lastName",
    label: "Last name",
    placeholder: "e.g. Appleseed",
    autoComplete: "family-name",
    maxLength: MAX_NAME_LENGTH,
    required: true,
  },
  {
    name: "email",
    label: "Email",
    placeholder: "e.g. email@example.com",
    autoComplete: "email",
    autoCapitalize: "none",
    inputMode: "email",
    maxLength: MAX_EMAIL_LENGTH,
  },
];

export default function ProfileForm({ children }: React.PropsWithChildren) {
  const { profile } = useDraft();
  const [problems, setProblems] = useState<ProfileProblems>({});
  const fieldsRef = useEarlyTyping();

  function changeField(name: ProfileField, value: string) {
    changeProfile({ [name]: value });
    setProblems((current) => ({ ...current, [name]: undefined }));
  }

  function profileToSave() {
    const found = profileProblems(profile);
    setProblems(found);
    if (Object.keys(found).length > 0) return null;
    return { profile: trimmedProfile(profile) };
  }

  return (
    <EditorForm onSave={profileToSave}>
      {children}
      <div className="space-y-6">
        <PhotoPicker />
        <div
          ref={fieldsRef}
          className="space-y-3 rounded-card bg-light-grey p-5 in-data-restoring-profile:**:placeholder:text-transparent"
        >
          {fields.map(({ name, ...field }) => (
            <TextField
              key={name}
              {...field}
              name={name}
              isRow
              spellCheck={false}
              value={profile[name]}
              error={problems[name]}
              onChange={(event) => changeField(name, event.target.value)}
            />
          ))}
        </div>
        <AccountCard />
      </div>
    </EditorForm>
  );
}
