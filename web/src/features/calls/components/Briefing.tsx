"use client";

import { useDeal, useDocuments, type BriefingBundle } from "@ember/api";
import { Surface, cn } from "@ember/ui";
import type { ReactNode } from "react";
import { CONTACT_ROLE_LABEL } from "@/lib/contactRoles";
import { dateTime, plural, shortDate } from "@/lib/format";
import { BRIEFING_COPY, BRIEFING_SECTIONS } from "../briefingCopy";
import { SourceChips, SourceProvider } from "./SourceDrawer";

function Block({ id, n, children }: { id: string; n: number; children: ReactNode }) {
  const label = BRIEFING_SECTIONS[n]?.label ?? id;
  return (
    <Surface role="region" id={id} aria-labelledby={`${id}-h`} className="scroll-mt-4 p-5">
      <h3 id={`${id}-h`} className="text-base font-semibold text-coal">
        <span className="mr-2 text-smoke">{n + 1}</span>
        {label}
      </h3>
      <div className="mt-3 space-y-4 text-sm text-coal">{children}</div>
    </Surface>
  );
}

function Label({ children }: { children: ReactNode }) {
  return <h4 className="text-detail text-smoke">{children}</h4>;
}

function Facts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt className="text-detail text-smoke">{k}</dt>
          <dd className="max-w-[60ch]">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Briefing({ bundle, action }: { bundle: BriefingBundle; action: ReactNode }) {
  const { briefing: b, account: a, people, sources, reviewerName } = bundle;
  const docs = useDocuments();
  const deal = useDeal(b.dealId);
  const person = (contactId: string) => people.find((p) => p.contactId === contactId);
  const attendees = b.snapshot.attendeeContactIds.flatMap((id) => {
    const p = person(id);
    return p ? [p] : [];
  });

  return (
    <SourceProvider sources={sources}>
      <div className="space-y-4" data-tour="brief">
        <p className="text-sm text-smoke">
          {BRIEFING_COPY.provenance(dateTime(b.researchedAt), reviewerName)}{" "}
          {BRIEFING_COPY.sourcesHint}
        </p>
        <nav aria-label={BRIEFING_COPY.sectionNav}>
          <ol className="flex flex-wrap gap-2">
            {BRIEFING_SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="inline-block rounded-pill border border-cinder bg-ash px-3 py-1 text-detail text-coal hover:border-iris"
                >
                  {i + 1}. {s.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <Block id="snapshot" n={0}>
          <Facts
            rows={[
              [BRIEFING_COPY.goal, b.snapshot.goal],
              [BRIEFING_COPY.nextStep, b.snapshot.desiredNextStep],
              [BRIEFING_COPY.stage, b.snapshot.stageNote],
              [BRIEFING_COPY.dealSize, b.snapshot.dealSize],
            ]}
          />
          <div>
            <Label>{BRIEFING_COPY.attendees}</Label>
            <ul aria-label="Who is on the call" className="mt-1 flex flex-wrap gap-2">
              {attendees.map((p) => {
                const role = deal.data?.contacts.find((c) => c.id === p.contactId)?.role;
                return (
                  <li
                    key={p.contactId}
                    className="rounded-control border border-cinder bg-ash px-3 py-1.5"
                  >
                    <span className="font-medium">{p.name}</span>
                    <span className="text-smoke">, {p.title}</span>
                    {role ? (
                      <span className="ml-2 rounded-pill border border-iris/40 bg-iris-wash px-2 py-0.5 text-detail text-iris-ink">
                        {CONTACT_ROLE_LABEL[role]}
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        </Block>

        <Block id="company" n={1}>
          <p className="max-w-[72ch]">{a.overview}</p>
          <Facts
            rows={[
              ["Industry", a.industry],
              ["Size", a.size],
              ["Headquarters", a.hq],
              ["Founded", String(a.founded)],
              ["Revenue", a.revenueBand],
            ]}
          />
          <div>
            <Label>{BRIEFING_COPY.funding}</Label>
            <ul className="mt-1 space-y-1">
              {a.funding.map((f) => (
                <li key={f.round}>
                  {f.round}, {f.amount}, {shortDate(f.date)}. {f.investors}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Label>{BRIEFING_COPY.stack}</Label>
            <ul className="mt-1 space-y-1">
              {a.techStack.map((t) => (
                <li key={t.area}>
                  <span className="font-medium">{t.area}:</span> {t.tools}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Label>{BRIEFING_COPY.competitors}</Label>
            <ul className="mt-1 space-y-1">
              {a.competitors.map((c) => (
                <li key={c.name}>
                  <span className="font-medium">{c.name}.</span> {c.note}
                </li>
              ))}
            </ul>
          </div>
        </Block>

        <Block id="signals" n={2}>
          <div>
            <Label>{BRIEFING_COPY.news}</Label>
            {a.news.length === 0 ? (
              <p className="mt-1 text-smoke">{BRIEFING_COPY.noSignals}</p>
            ) : (
              <ul className="mt-1 space-y-3">
                {a.news.map((n) => (
                  <li key={n.title}>
                    <p className="font-medium">
                      {n.title} <span className="font-normal text-smoke">{shortDate(n.date)}</span>
                    </p>
                    <p className="max-w-[72ch]">{n.summary}</p>
                    <SourceChips ids={[n.sourceId]} />
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <Label>{BRIEFING_COPY.hiring}</Label>
            <ul className="mt-1 space-y-3">
              {a.hiring.map((h) => (
                <li key={h.roles}>
                  <p className="font-medium">
                    {h.roles}{" "}
                    <span className="font-normal text-smoke">{plural(h.count, "open role")}</span>
                  </p>
                  <p className="max-w-[72ch]">{h.signal}</p>
                  <SourceChips ids={[h.sourceId]} />
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Label>{BRIEFING_COPY.reviews}</Label>
            <ul className="mt-1 space-y-2">
              {a.reviews.map((r) => (
                <li key={r.site}>
                  <span className="font-medium">
                    {r.site}, {r.rating}.
                  </span>{" "}
                  {r.theme} <SourceChips ids={[r.sourceId]} />
                </li>
              ))}
            </ul>
          </div>
        </Block>

        <Block id="people" n={3}>
          <div className="space-y-6">
            {people.map((p) => (
              <article
                key={p.contactId}
                aria-label={p.name}
                className="rounded-control border border-cinder p-4"
              >
                <h4 className="font-semibold">
                  {p.name}{" "}
                  <span className="font-normal text-smoke">
                    {p.title}, {p.tenure}
                  </span>
                </h4>
                <p className="mt-1 max-w-[72ch]">{p.summary}</p>
                <div className="mt-3 grid gap-4 lg:grid-cols-2">
                  <div>
                    <Label>{BRIEFING_COPY.caresHeading}</Label>
                    <ul className="mt-1 space-y-2">
                      {p.cares.map((c) => (
                        <li key={c.topic}>
                          <span className="font-medium">{c.topic}.</span> {c.evidence}{" "}
                          <SourceChips ids={c.sourceIds} />
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <Label>{BRIEFING_COPY.styleHeading}</Label>
                    <p className="mt-1">{p.style.summary}</p>
                    <ul className="mt-1 space-y-1 text-smoke">
                      {p.style.evidence.map((e) => (
                        <li key={e.text}>
                          {e.text} {e.sourceId ? <SourceChips ids={[e.sourceId]} /> : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                {p.activity.length > 0 ? (
                  <div className="mt-3">
                    <Label>{BRIEFING_COPY.activityHeading}</Label>
                    <ul className="mt-1 space-y-2">
                      {p.activity.map((x) => (
                        <li key={x.sourceId}>
                          <span className="text-smoke">{shortDate(x.date)}</span> {x.summary}{" "}
                          <SourceChips ids={[x.sourceId]} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </Block>

        <Block id="history" n={4}>
          <ol className="space-y-3">
            {b.relationship.map((r) => (
              <li key={r.id}>
                <p>
                  <span className="text-smoke">{shortDate(r.at)}</span> {r.summary}
                </p>
                {r.sourceId ? <SourceChips ids={[r.sourceId]} /> : null}
              </li>
            ))}
          </ol>
        </Block>

        <Block id="pains" n={5}>
          <ul className="space-y-3">
            {b.painPoints.map((p) => (
              <li key={p.id}>
                <p className="font-medium">{p.pain}</p>
                <p className="max-w-[72ch] text-smoke">{p.evidence}</p>
                <SourceChips ids={p.sourceIds} />
              </li>
            ))}
          </ul>
        </Block>

        <Block id="talking" n={6}>
          <ul className="list-disc space-y-1 pl-5">
            {b.talkingPoints.map((t) => (
              <li key={t} className="max-w-[72ch]">
                {t}
              </li>
            ))}
          </ul>
          <div>
            <Label>{BRIEFING_COPY.caseStudies}</Label>
            <ul className="mt-1 space-y-2">
              {b.caseStudies.map((c) => (
                <li key={c.documentId}>
                  <span className="font-medium">
                    {docs.data?.find((d) => d.id === c.documentId)?.title ?? c.documentId}.
                  </span>{" "}
                  {c.why}
                </li>
              ))}
            </ul>
          </div>
        </Block>

        <Block id="questions" n={7}>
          <ol className="list-decimal space-y-2 pl-5">
            {b.questions.map((q) => (
              <li key={q.id} className="max-w-[72ch]">
                {q.text} <span className="text-detail text-smoke">{q.topic}</span>
              </li>
            ))}
          </ol>
        </Block>

        <Block id="objections" n={8}>
          <ul className="space-y-3">
            {b.objections.map((o) => (
              <li key={o.id}>
                <p className="font-medium">{o.objection}</p>
                <p className="max-w-[72ch]">
                  <span className="text-smoke">{BRIEFING_COPY.response}: </span>
                  {o.response}
                </p>
              </li>
            ))}
          </ul>
          <div>
            <Label>{BRIEFING_COPY.landmines}</Label>
            <ul className="mt-1 space-y-1">
              {b.landmines.map((l) => (
                <li key={l.topic}>
                  <span className="font-medium">{l.topic}.</span> {l.why}
                </li>
              ))}
            </ul>
          </div>
        </Block>

        <Block id="trail" n={9}>
          <ol className="space-y-3 border-l border-cinder pl-4">
            {b.trail.map((t) => (
              <li key={t.step}>
                <p>
                  <span className="font-medium">{t.step}</span>{" "}
                  <span className="text-smoke">
                    {dateTime(t.at)}
                    {t.count !== null ? `, ${plural(t.count, "source")}` : ""}
                  </span>
                </p>
                <p className="max-w-[72ch] text-smoke">{t.detail}</p>
              </li>
            ))}
          </ol>
          <div>
            <Label>{plural(sources.length, "source")} in this research set</Label>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {sources.map((s) => (
                <li key={s.id}>
                  <SourceChips ids={[s.id]} />
                </li>
              ))}
            </ul>
          </div>
        </Block>

        <div className={cn("rounded-panel border border-cinder bg-paper p-4")}>{action}</div>
      </div>
    </SourceProvider>
  );
}
