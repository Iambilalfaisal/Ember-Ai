"use client";

import type { Source } from "@ember/api";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogTitle,
  SheetContent,
  Button,
  cn,
} from "@ember/ui";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { shortDate } from "@/lib/format";
import { BRIEFING_COPY, SOURCE_KIND_LABEL } from "../briefingCopy";

type Ctx = { byId: Map<string, Source>; open: (id: string) => void };
const SourceContext = createContext<Ctx | null>(null);

/** Holds the research set and the one source open in the drawer. */
export function SourceProvider({ sources, children }: { sources: Source[]; children: ReactNode }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const byId = useMemo(() => new Map(sources.map((s) => [s.id, s])), [sources]);
  const source = openId ? byId.get(openId) : undefined;
  return (
    <SourceContext.Provider value={{ byId, open: setOpenId }}>
      {children}
      <Dialog open={openId !== null} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent aria-describedby="source-meta">
          {source ? (
            <>
              <p className="text-detail text-smoke">{SOURCE_KIND_LABEL[source.kind]}</p>
              <DialogTitle className="mt-1 text-xl">{source.title}</DialogTitle>
              <DialogDescription id="source-meta" className="mt-1 text-sm text-smoke">
                {source.publisher}, {shortDate(source.date)}
              </DialogDescription>
              <blockquote className="mt-5 rounded-control border-l-2 border-iris bg-ash p-4 text-sm text-coal">
                {source.excerpt}
              </blockquote>
            </>
          ) : (
            <>
              <DialogTitle className="text-xl">Source</DialogTitle>
              <DialogDescription id="source-meta" className="mt-2 text-sm text-smoke">
                {BRIEFING_COPY.sourceNotFound}
              </DialogDescription>
            </>
          )}
          <div className="mt-6">
            <DialogClose asChild>
              <Button>{BRIEFING_COPY.sourceDrawerClose}</Button>
            </DialogClose>
          </div>
        </SheetContent>
      </Dialog>
    </SourceContext.Provider>
  );
}

/** A small button that opens one source in the drawer. */
export function SourceChip({ id, className }: { id: string; className?: string }) {
  const ctx = useContext(SourceContext);
  const source = ctx?.byId.get(id);
  if (!ctx || !source) return null;
  return (
    <button
      type="button"
      onClick={() => ctx.open(id)}
      aria-label={`Open source: ${source.title}`}
      className={cn(
        "inline-flex items-center gap-1 rounded-pill border border-cinder bg-ash px-2 py-0.5 text-detail text-smoke hover:border-iris hover:text-coal",
        className,
      )}
    >
      {SOURCE_KIND_LABEL[source.kind]}
      <span className="max-w-[16ch] truncate">{source.publisher}</span>
    </button>
  );
}

export function SourceChips({ ids }: { ids: string[] }) {
  if (ids.length === 0) return null;
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      {ids.map((id) => (
        <SourceChip key={id} id={id} />
      ))}
    </span>
  );
}
