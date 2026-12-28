"use client";

import { glideFrom, leaveFrom, spotOf, type Exit, type Spot } from "@/lib";
import { Component } from "react";

type AnimateChangesProps = React.PropsWithChildren<{
  container: React.RefObject<HTMLElement | null>;
  watch: string | number | boolean | null | undefined;
  onEnter?: (element: HTMLElement) => void;
  exit?: Exit;
}>;

type Spots = Map<HTMLElement, Spot>;

let isRestored = false;

export function startAnimatingChanges() {
  isRestored = true;
}

const childrenOf = (container: HTMLElement | null) =>
  Array.from(container?.children ?? []) as HTMLElement[];

export default class AnimateChanges extends Component<AnimateChangesProps> {
  override getSnapshotBeforeUpdate(previous: AnimateChangesProps) {
    const { container, watch } = this.props;
    if (!isRestored || watch === previous.watch) return null;
    return new Map(
      childrenOf(container.current).map((child) => [child, spotOf(child)]),
    );
  }

  override componentDidUpdate(
    _props: AnimateChangesProps,
    _state: unknown,
    before: Spots | null,
  ) {
    if (!before) return;
    const { container, onEnter, exit } = this.props;
    for (const child of childrenOf(container.current)) {
      if (!before.has(child)) onEnter?.(child);
    }
    glideFrom(Array.from(before).filter(([child]) => child.isConnected));
    for (const [child, spot] of before) leaveFrom(child, spot, exit);
  }

  override render() {
    return this.props.children;
  }
}
