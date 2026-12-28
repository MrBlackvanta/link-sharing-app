import { ArrowRightIcon } from "@/components/icons";
import { platformColors, PlatformIcon } from "@/components/platform";
import { platformById } from "@/data";
import { profileUrl, type ProfileLink } from "@/lib";

type ProfileLinkButtonProps = {
  link: ProfileLink;
};

export default function ProfileLinkButton({
  link: { platform, url },
}: ProfileLinkButtonProps) {
  return (
    <a
      href={profileUrl(platform, url) ?? undefined}
      target="_blank"
      rel="noopener noreferrer"
      className={`flex items-center gap-2 rounded-control p-4 forced-colors:border [[href]]:hover:shadow-focus ${platformColors[platform]}`}
    >
      <PlatformIcon platform={platform} className="size-5" />
      <span className="grow">{platformById[platform].name}</span>
      <ArrowRightIcon className="fill-(--arrow,currentColor)" />
    </a>
  );
}
