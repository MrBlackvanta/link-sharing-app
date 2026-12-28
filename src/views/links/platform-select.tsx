import { ChevronDownIcon } from "@/components/icons";
import { AnimateChanges } from "@/components/motion";
import { PlatformIcon } from "@/components/platform";
import { platformById, platforms, type PlatformId } from "@/data";
import {
  findByPrefix,
  move,
  moveActive,
  opensUpward,
  QUICK_MS,
  SHORT_MS,
  visibleBottom,
} from "@/lib";
import { useEffect, useId, useRef, useState } from "react";

const TYPING_PAUSE = 500;
const MENU_HEIGHT_WITH_GAP = 359;
const names = platforms.map(({ name }) => name);

type PlatformSelectProps = {
  value: PlatformId;
  onChange: (platform: PlatformId) => void;
};

export default function PlatformSelect({
  value,
  onChange,
}: PlatformSelectProps) {
  const id = useId();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isUpward, setIsUpward] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const labelId = `${id}-label`;
  const listId = `${id}-list`;
  const isOpen = activeIndex !== null;
  const nearField = `0 ${isUpward ? 8 : -8}px`;
  const selectedIndex = platforms.findIndex(
    (platform) => platform.id === value,
  );

  useEffect(() => {
    if (activeIndex === null) return;
    const list = listRef.current;
    list?.scrollIntoView({ block: "nearest" });
    list?.children[activeIndex].scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  function activate(index: number) {
    if (!isOpen && triggerRef.current) {
      setIsUpward(
        opensUpward(
          triggerRef.current.getBoundingClientRect(),
          visibleBottom(),
          MENU_HEIGHT_WITH_GAP,
        ),
      );
    }
    setActiveIndex(index);
  }

  function unfold(menu: HTMLElement) {
    move(
      menu,
      { opacity: [0, 1], translate: [nearField, "0 0"] },
      { duration: SHORT_MS },
    );
  }

  function close() {
    setActiveIndex(null);
  }

  function choose(index: number) {
    onChange(platforms[index].id);
    close();
  }

  function typeAhead(character: string, at: number) {
    const isContinuing = at - typed.current.at < TYPING_PAUSE;
    const text = (isContinuing ? typed.current.text : "") + character;
    typed.current = { text, at };
    const current = activeIndex ?? selectedIndex;
    activate(findByPrefix(names, text, current) ?? current);
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    const { key, altKey, ctrlKey, metaKey, timeStamp } = event;
    if (ctrlKey || metaKey) return;

    const isTyping =
      typed.current.text !== "" && timeStamp - typed.current.at < TYPING_PAUSE;
    if (key.length === 1 && (key !== " " || isTyping)) {
      event.preventDefault();
      typeAhead(key, timeStamp);
      return;
    }

    if (!isOpen) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) {
        event.preventDefault();
        activate(selectedIndex);
      } else if (key === "Home" || key === "End") {
        event.preventDefault();
        activate(key === "Home" ? 0 : platforms.length - 1);
      }
      return;
    }

    if (key === "Tab") {
      choose(activeIndex);
      return;
    }
    if (key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (key === "Enter" || key === " " || (altKey && key === "ArrowUp")) {
      event.preventDefault();
      choose(activeIndex);
      return;
    }
    const next = moveActive(key, activeIndex, platforms.length);
    if (next !== null) {
      event.preventDefault();
      activate(next);
    }
  }

  function stopFirefoxClickOnSpace(event: React.KeyboardEvent) {
    const { key } = event;
    if (key === " ") event.preventDefault();
  }

  return (
    <div>
      <span id={labelId} className="block text-caption">
        Platform
      </span>
      <AnimateChanges
        container={fieldRef}
        watch={isOpen}
        onEnter={unfold}
        exit={{ translate: nearField, duration: QUICK_MS }}
      >
        <div ref={fieldRef} className="relative mt-1">
          <button
            ref={triggerRef}
            type="button"
            role="combobox"
            aria-labelledby={labelId}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            aria-controls={isOpen ? listId : undefined}
            aria-activedescendant={isOpen ? `${id}-${activeIndex}` : undefined}
            onClick={(event) => {
              event.currentTarget.focus();
              if (isOpen) close();
              else activate(selectedIndex);
            }}
            onKeyDown={handleKeyDown}
            onKeyUp={stopFirefoxClickOnSpace}
            onBlur={close}
            className="group/trigger peer/trigger flex v-field items-center gap-3 pl-3.75 text-left aria-expanded:border-purple aria-expanded:shadow-focus"
          >
            <PlatformIcon platform={value} className="text-grey" />
            <span className="grow">{platformById[value].name}</span>
            <ChevronDownIcon className="text-purple group-aria-expanded/trigger:rotate-180 motion-safe:transition-[rotate] motion-safe:duration-100 motion-safe:group-aria-expanded/trigger:duration-150" />
          </button>
          {isOpen && (
            <div
              ref={listRef}
              id={listId}
              role="listbox"
              tabIndex={-1}
              aria-labelledby={labelId}
              onMouseDown={(event) => event.preventDefault()}
              data-upward={isUpward || undefined}
              className="absolute inset-x-0 top-full z-10 mt-4 max-h-85.75 scrollbar-thin overflow-y-auto rounded-control bg-white shadow-float inset-ring inset-ring-line peer-focus-visible/trigger:*:data-active:outline-2 peer-focus-visible/trigger:*:data-active:-outline-offset-2 peer-focus-visible/trigger:*:data-active:outline-purple data-upward:top-auto data-upward:bottom-full data-upward:mt-0 data-upward:mb-4 forced-colors:border"
            >
              {platforms.map((platform, index) => (
                <div
                  key={platform.id}
                  id={`${id}-${index}`}
                  role="option"
                  tabIndex={-1}
                  aria-selected={index === selectedIndex}
                  data-active={index === activeIndex || undefined}
                  onClick={() => choose(index)}
                  className="group/option relative flex cursor-pointer items-center gap-3 rounded-control px-4 pt-3 pb-3.25 after:absolute after:inset-x-4 after:bottom-0 after:h-px after:bg-line last:after:hidden hover:text-purple aria-selected:text-purple data-active:text-purple"
                >
                  <PlatformIcon
                    platform={platform.id}
                    className="text-grey group-hover/option:text-purple group-aria-selected/option:text-purple group-data-active/option:text-purple"
                  />
                  {platform.name}
                </div>
              ))}
            </div>
          )}
        </div>
      </AnimateChanges>
    </div>
  );
}
