import { Avatar } from "@/components/ui";
import { fullName, initials, type Page } from "@/lib";
import ProfileLinkButton from "./profile-link-button";

export default function ProfileCard({ profile, links }: Page) {
  const name = fullName(profile);
  const email = profile.email.trim();
  const hasAvatar = Boolean(profile.photo ?? initials(profile));
  const hasIdentity = hasAvatar || email;

  return (
    <div className="flex flex-col gap-14">
      <div
        className={
          hasIdentity
            ? "flex flex-col items-center gap-6.25 text-center"
            : "sr-only"
        }
      >
        {hasAvatar && <Avatar profile={profile} className="size-26" />}
        <div className="w-full space-y-2 wrap-anywhere">
          <h1 className={name ? "text-title" : "sr-only"}>
            {name || "Your page"}
          </h1>
          {email && <p className="text-grey">{email}</p>}
        </div>
      </div>
      {links.length > 0 && (
        <ul aria-label="Links" className="space-y-5">
          {links.map((link) => (
            <li key={link.id}>
              <ProfileLinkButton link={link} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
