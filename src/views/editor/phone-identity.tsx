import { fullName, initials, type Profile } from "@/lib";

type PhoneIdentityProps = {
  profile: Profile;
};

export default function PhoneIdentity({ profile }: PhoneIdentityProps) {
  const name = fullName(profile);
  const email = profile.email.trim();

  return (
    <div className="flex shrink-0 flex-col items-center text-center in-data-[restoring-profile=name-only]:h-37 in-data-[restoring-profile=with-email]:h-44.25">
      {profile.photo ? (
        <img
          src={profile.photo}
          alt=""
          width="96"
          height="96"
          className="size-24 rounded-full object-cover ring-4 ring-purple"
        />
      ) : (
        <div
          aria-hidden="true"
          className="grid size-24 place-items-center rounded-full bg-skeleton text-title text-grey"
        >
          {initials(profile)}
        </div>
      )}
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
