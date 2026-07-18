import type { ReactNode } from "react";
import type { ScoredTitle, Title } from "../types";
import { TitleCard } from "./TitleCard";
import { ScrollRow } from "./ScrollRow";

interface Item {
  title: Title;
  reasons?: string[];
  progress?: number;
}

export function Row({
  title,
  titles,
  scored,
  items: itemList,
  onSelect,
  action,
}: {
  title: string;
  titles?: Title[];
  scored?: ScoredTitle[];
  items?: Item[];
  onSelect: (id: string) => void;
  action?: ReactNode;
}) {
  const items: Item[] =
    itemList ??
    scored?.map((s) => ({ title: s.title, reasons: s.reasons })) ??
    titles?.map((t) => ({ title: t })) ??
    [];

  if (!items.length) return null;

  return (
    <ScrollRow title={title} action={action}>
      {items.map((it, i) => (
        <TitleCard
          key={`${it.title.id}-${i}`}
          title={it.title}
          reasons={it.reasons}
          progress={it.progress}
          onSelect={onSelect}
        />
      ))}
    </ScrollRow>
  );
}
