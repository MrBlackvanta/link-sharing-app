import { DragHandleIcon, LinkIcon } from "@/components/icons";
import { TextField } from "@/components/ui";
import { platformById } from "@/data";
import type { ProfileLink } from "@/lib";
import { changeLink } from "@/store";
import { useId } from "react";
import PlatformSelect from "./platform-select";

type LinkCardProps = {
  link: ProfileLink;
  position: number;
  onRemove: () => void;
};

export default function LinkCard({ link, position, onRemove }: LinkCardProps) {
  const headingId = useId();

  return (
    <li>
      <fieldset
        aria-labelledby={headingId}
        className="space-y-3 rounded-card bg-light-grey p-5"
      >
        <div className="flex items-center gap-2 text-grey">
          <DragHandleIcon />
          <h2 id={headingId} className="grow font-bold">
            Link #{position}
          </h2>
          <button
            type="button"
            onClick={(event) => {
              if (event.detail < 2) onRemove();
            }}
            className="hover:text-purple"
          >
            Remove<span className="sr-only"> link #{position}</span>
          </button>
        </div>
        <PlatformSelect
          value={link.platform}
          onChange={(platform) => changeLink(link.id, { platform })}
        />
        <TextField
          label="Link"
          Icon={LinkIcon}
          type="url"
          value={link.url}
          onChange={(event) => changeLink(link.id, { url: event.target.value })}
          placeholder={`e.g. ${platformById[link.platform].example}`}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
        />
      </fieldset>
    </li>
  );
}
