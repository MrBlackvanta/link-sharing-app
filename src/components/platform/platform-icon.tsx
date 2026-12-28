import {
  CodepenIcon,
  CodewarsIcon,
  DevtoIcon,
  FacebookIcon,
  FreecodecampIcon,
  FrontendMentorIcon,
  GithubIcon,
  GitlabIcon,
  HashnodeIcon,
  LinkedinIcon,
  StackOverflowIcon,
  TwitchIcon,
  TwitterIcon,
  YoutubeIcon,
} from "@/components/icons";
import type { PlatformId } from "@/data";

const icons: Record<
  PlatformId,
  React.ComponentType<React.SVGProps<SVGSVGElement>>
> = {
  codepen: CodepenIcon,
  codewars: CodewarsIcon,
  devto: DevtoIcon,
  facebook: FacebookIcon,
  freecodecamp: FreecodecampIcon,
  "frontend-mentor": FrontendMentorIcon,
  github: GithubIcon,
  gitlab: GitlabIcon,
  hashnode: HashnodeIcon,
  linkedin: LinkedinIcon,
  "stack-overflow": StackOverflowIcon,
  twitch: TwitchIcon,
  twitter: TwitterIcon,
  youtube: YoutubeIcon,
};

type PlatformIconProps = React.SVGProps<SVGSVGElement> & {
  platform: PlatformId;
};

export default function PlatformIcon({
  platform,
  ...props
}: PlatformIconProps) {
  const Icon = icons[platform];

  return <Icon {...props} />;
}
