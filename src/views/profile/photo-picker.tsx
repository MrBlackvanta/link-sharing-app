"use client";

import { UploadImageIcon } from "@/components/icons";
import { AnimateChanges } from "@/components/motion";
import { fadeIn, MAX_PHOTO_SIDE, PHOTO_TYPES, readPhoto } from "@/lib";
import { changeProfile, useDraft } from "@/store";
import { useId, useRef, useState } from "react";

export default function PhotoPicker() {
  const { photo } = useDraft().profile;
  const labelId = useId();
  const hintId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<HTMLSpanElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const [problem, setProblem] = useState<string>();

  async function choose({ target }: React.ChangeEvent<HTMLInputElement>) {
    const file = target.files?.[0];
    if (!file) return;
    target.value = "";
    setProblem(undefined);
    const read = await readPhoto(file);
    if (read.photo) changeProfile({ photo: read.photo });
    setProblem(read.problem);
  }

  function remove() {
    changeProfile({ photo: null });
    setProblem(undefined);
    inputRef.current?.focus();
  }

  return (
    <fieldset
      aria-labelledby={labelId}
      className="relative v-field-row space-y-4 rounded-card bg-light-grey p-5 md:space-y-0"
    >
      <p id={labelId} className="text-grey">
        Profile picture
      </p>
      <div className="flex flex-col gap-6 md:flex-row md:items-center">
        <label
          data-filled={photo ? true : undefined}
          className="relative grid size-48.25 shrink-0 place-content-center justify-items-center gap-2 overflow-clip rounded-card bg-light-purple font-semibold text-purple outline-offset-2 outline-purple v-fades hover:shadow-focus has-focus-visible:outline-2 data-filled:text-white forced-colors:border"
        >
          <AnimateChanges container={photoRef} watch={photo} onEnter={fadeIn}>
            <span ref={photoRef} className="absolute inset-0">
              {photo && (
                <span
                  key={photo}
                  className="absolute inset-0 overflow-clip rounded-card"
                >
                  <img src={photo} alt="" className="size-full object-cover" />
                  <span className="absolute inset-0 bg-photo-scrim" />
                </span>
              )}
            </span>
          </AnimateChanges>
          <UploadImageIcon className="relative in-data-restoring-profile:invisible" />
          <span className="relative in-data-restoring-profile:invisible">
            {photo ? "Change Image" : "+ Upload Image"}
          </span>
          <input
            ref={inputRef}
            type="file"
            title=""
            accept={PHOTO_TYPES.join()}
            aria-describedby={hintId}
            onChange={choose}
            className="absolute inset-0 cursor-pointer opacity-0 file:cursor-pointer"
          />
        </label>
        <AnimateChanges
          container={detailsRef}
          watch={photo !== null}
          onEnter={fadeIn}
        >
          <div ref={detailsRef} className="flex flex-col items-start gap-2">
            <p id={hintId} className="text-caption text-grey">
              {problem ? (
                <span role="alert" className="text-red">
                  {problem}
                </span>
              ) : (
                `Image must be below ${MAX_PHOTO_SIDE}x${MAX_PHOTO_SIDE}px. Use PNG or JPG format.`
              )}
            </p>
            {photo && (
              <button
                type="button"
                onClick={remove}
                className="absolute top-5 right-5 text-grey hover:text-purple md:static"
              >
                Remove<span className="max-md:sr-only"> photo</span>
              </button>
            )}
          </div>
        </AnimateChanges>
      </div>
    </fieldset>
  );
}
