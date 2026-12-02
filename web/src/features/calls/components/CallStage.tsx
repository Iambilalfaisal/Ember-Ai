"use client";

import type { Participant } from "@ember/api";
import { Button, cn } from "@ember/ui";
import { Mic, MicOff, MonitorUp, Video, VideoOff } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Avatar } from "@/components/Avatar";

function Tile({
  name,
  role,
  you,
  speaking,
}: {
  name: string;
  role: string;
  you?: boolean;
  speaking?: boolean;
}) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("");
  return (
    <figure
      className={cn(
        "flex min-w-0 items-center gap-3 rounded-panel border bg-paper p-3 transition-instant",
        speaking ? "border-iris ring-1 ring-iris" : "border-cinder",
      )}
    >
      <Avatar initials={initials} className="size-10 shrink-0 text-sm" />
      <figcaption className="min-w-0">
        <p className="truncate text-sm font-medium text-coal">{you ? `${name} (you)` : name}</p>
        <p className="truncate text-detail text-smoke">
          {speaking ? <span className="font-medium text-iris-ink">Speaking</span> : role}
        </p>
      </figcaption>
    </figure>
  );
}

function Toggle({
  on,
  onLabel,
  offLabel,
  OnIcon,
  OffIcon,
  onToggle,
}: {
  on: boolean;
  onLabel: string;
  offLabel: string;
  OnIcon: typeof Mic;
  OffIcon: typeof Mic;
  onToggle: () => void;
}) {
  const Icon = on ? OnIcon : OffIcon;
  return (
    <Button
      variant="secondary"
      size="icon"
      aria-label={on ? onLabel : offLabel}
      aria-pressed={!on}
      onClick={onToggle}
    >
      <Icon aria-hidden="true" className="size-4" />
    </Button>
  );
}

/** A stand-in for the video call window. The controls only change how they look. */
export function CallStage({
  participants,
  onEnd,
  ending,
  speaking = null,
  children,
  className,
}: {
  participants: Participant[];
  onEnd: () => void;
  ending: boolean;
  /** The name of whoever is talking right now, so their tile lights up. */
  speaking?: string | null;
  /** The live transcript, shown between the people and the controls. */
  children?: ReactNode;
  className?: string;
}) {
  const [mic, setMic] = useState(true);
  const [camera, setCamera] = useState(true);
  const [sharing, setSharing] = useState(false);
  const client = participants.filter((p) => p.side === "client");
  const rep = participants.find((p) => p.side === "rep");

  return (
    <section
      aria-label="Call stage"
      className={cn("flex min-h-0 min-w-0 flex-col gap-4", className)}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        {client.slice(0, 2).map((p) => (
          <Tile key={p.name} name={p.name} role={p.role} speaking={p.name === speaking} />
        ))}
        {rep ? <Tile name={rep.name} role={rep.role} you speaking={rep.name === speaking} /> : null}
      </div>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Toggle
          on={mic}
          onLabel="Mute microphone"
          offLabel="Unmute microphone"
          OnIcon={Mic}
          OffIcon={MicOff}
          onToggle={() => setMic((v) => !v)}
        />
        <Toggle
          on={camera}
          onLabel="Turn camera off"
          offLabel="Turn camera on"
          OnIcon={Video}
          OffIcon={VideoOff}
          onToggle={() => setCamera((v) => !v)}
        />
        <Button
          variant="secondary"
          size="icon"
          aria-label={sharing ? "Stop sharing screen" : "Share screen"}
          aria-pressed={sharing}
          onClick={() => setSharing((v) => !v)}
        >
          <MonitorUp aria-hidden="true" className="size-4" />
        </Button>
        <Button variant="primary" onClick={onEnd} disabled={ending}>
          End call
        </Button>
      </div>
    </section>
  );
}
