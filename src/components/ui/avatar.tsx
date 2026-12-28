import { initials, type Profile } from "@/lib";

type AvatarProps = {
  profile: Profile;
  className: string;
};

export default function Avatar({ profile, className }: AvatarProps) {
  if (profile.photo) {
    return (
      <img
        src={profile.photo}
        alt=""
        width="384"
        height="384"
        className={`rounded-full object-cover ring-4 ring-purple ${className}`}
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className={`grid place-items-center rounded-full bg-skeleton text-title text-grey ${className}`}
    >
      {initials(profile)}
    </div>
  );
}
