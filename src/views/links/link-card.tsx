import { LinkIcon } from "@/components/icons";
import { TextField } from "@/components/ui";
import { platformById } from "@/data";
import type { ProfileLink } from "@/lib";
import { changeLink } from "@/store";
import { useId } from "react";
import CardHeader from "./card-header";
import PlatformSelect from "./platform-select";
import type { Reorder } from "./use-reorder";

type LinkCardProps = {
  link: ProfileLink;
  index: number;
  count: number;
  reorder: Reorder;
  problem: string | undefined;
  onRemove: () => void;
};

export default function LinkCard({
  link,
  index,
  count,
  reorder,
  problem,
  onRemove,
}: LinkCardProps) {
  const headingId = useId();
  const mode = reorder.modeOf(link.id);
  const place = reorder.placeOf(index);

  return (
    <li
      data-held={mode !== undefined || undefined}
      data-dragging={mode === "dragging" || undefined}
      data-shifted={place.shift !== 0 || undefined}
      style={{ "--shift": `${place.shift}px` } as React.CSSProperties}
      className="group/card relative data-dragging:translate-y-(--drag-y) data-held:z-20 data-shifted:translate-y-(--shift)"
    >
      <fieldset
        aria-labelledby={headingId}
        data-lifted={mode === "lifted" || undefined}
        className="space-y-3 rounded-card bg-light-grey p-5 v-fades group-data-dragging/card:shadow-float data-lifted:shadow-focus data-lifted:inset-ring data-lifted:inset-ring-purple forced-colors:data-lifted:border"
      >
        <CardHeader
          headingId={headingId}
          index={index}
          position={place.index + 1}
          count={count}
          reorder={reorder}
          isLifted={mode === "lifted"}
          onRemove={onRemove}
        />
        <PlatformSelect
          value={link.platform}
          onChange={(platform) => changeLink(link.id, { platform })}
        />
        <TextField
          label="Link"
          error={problem}
          Icon={LinkIcon}
          inputMode="url"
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
