import { AnimateChanges } from "@/components/motion";
import { Avatar } from "@/components/ui";
import { fadeIn, fullName, type Profile } from "@/lib";
import { useRef } from "react";

type PhoneIdentityProps = {
  profile: Profile;
};

export default function PhoneIdentity({ profile }: PhoneIdentityProps) {
  const name = fullName(profile);
  const email = profile.email.trim();
  const avatarRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex shrink-0 flex-col items-center text-center in-data-[restoring-profile=name-only]:h-37 in-data-[restoring-profile=with-email]:h-44.25">
      <AnimateChanges
        container={avatarRef}
        watch={profile.photo}
        onEnter={fadeIn}
      >
        <div ref={avatarRef}>
          <Avatar key={profile.photo} profile={profile} className="size-24" />
        </div>
      </AnimateChanges>
      {name ? (
        <p className="mt-6.25 max-w-full text-phone-name wrap-anywhere">
          {name}
        </p>
      ) : (
        <div className="mt-6.25 h-4 w-40 rounded-full bg-skeleton" />
      )}
      {email && (
        <p className="mt-2 max-w-full text-phone-email wrap-anywhere text-grey">
          {email}
        </p>
      )}
      {!name && !email && (
        <div className="mt-3.25 h-2 w-18 rounded-full bg-skeleton" />
      )}
    </div>
  );
}
