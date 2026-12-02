"use client";

import { useTasks, useTickets, useUpdateTicket, useUsers, type Ticket } from "@ember/api";
import { EmptyState, ErrorState, Input, Segmented, Skeleton } from "@ember/ui";
import { useScrollRestore, useUrlState } from "@/lib/useUrlState";
import { toast } from "sonner";
import { TaskList } from "../components/TaskList";
import { TicketBoard } from "../components/TicketBoard";
import { COLUMN_LABEL, TASKS_COPY } from "../copy";

type Filter = "open" | "done" | "all";
type View = "list" | "board";

const selectClass =
  "h-9 rounded-control border border-smoke bg-paper px-2 text-sm text-coal transition-instant hover:border-iris focus-visible:border-iris";

export function TasksScreen() {
  const [url, setUrl] = useUrlState({
    view: "list",
    show: "open",
    assignee: "all",
    q: "",
  });
  const view: View = url.view === "board" ? "board" : "list";
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label={TASKS_COPY.view}
          value={view}
          onValueChange={(v) => setUrl({ view: v })}
          options={[
            { value: "list", label: TASKS_COPY.list },
            { value: "board", label: TASKS_COPY.board },
          ]}
        />
      </div>
      {view === "list" ? (
        <ListView
          filter={(["open", "done", "all"] as const).find((f) => f === url.show) ?? "open"}
          onFilter={(show) => setUrl({ show })}
        />
      ) : (
        <BoardView
          assignee={url.assignee}
          q={url.q}
          onAssignee={(assignee) => setUrl({ assignee })}
          onQ={(q) => setUrl({ q })}
        />
      )}
    </div>
  );
}

function ListView({ filter, onFilter }: { filter: Filter; onFilter: (f: Filter) => void }) {
  const { data, isPending, isError, refetch } = useTasks(
    filter === "all" ? {} : { status: filter },
  );
  useScrollRestore(!isPending);
  return (
    <>
      <Segmented
        label={TASKS_COPY.show}
        value={filter}
        onValueChange={onFilter}
        options={[
          { value: "open", label: "Open" },
          { value: "done", label: "Done" },
          { value: "all", label: "All" },
        ]}
      />
      {isPending ? (
        <div className="space-y-2" aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title={TASKS_COPY.loadFailed}
          description={TASKS_COPY.retryHint}
          onRetry={() => void refetch()}
        />
      ) : data.length === 0 ? (
        <EmptyState
          title={filter === "done" ? "Nothing is done yet" : "No open tasks"}
          description={
            filter === "done"
              ? "Tasks you finish appear here."
              : "Tasks are added when a call ends or someone adds one."
          }
        />
      ) : (
        <TaskList rows={data} label="Tasks" />
      )}
    </>
  );
}

function BoardView({
  assignee,
  q,
  onAssignee,
  onQ,
}: {
  assignee: string;
  q: string;
  onAssignee: (v: string) => void;
  onQ: (v: string) => void;
}) {
  const users = useUsers();
  const { data, isPending, isError, refetch } = useTickets({
    ...(assignee !== "all" && { assigneeId: assignee }),
    ...(q.trim() && { q: q.trim() }),
  });
  const update = useUpdateTicket();
  useScrollRestore(!isPending);

  const move = (t: Ticket, column: Ticket["column"]) =>
    update.mutate(
      { key: t.key, body: { column } },
      {
        onSuccess: () => toast(TASKS_COPY.moved(t.key, COLUMN_LABEL[column])),
        onError: () => toast.error(TASKS_COPY.moveFailed),
      },
    );

  const owners = users.data?.filter((u) => data?.some((t) => t.ownerId === u.id)) ?? [];
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-detail text-smoke">
          {TASKS_COPY.assignee}
          <select
            value={assignee}
            onChange={(e) => onAssignee(e.target.value)}
            className={selectClass}
          >
            <option value="all">{TASKS_COPY.allPeople}</option>
            {(assignee === "all" ? owners : (users.data ?? [])).map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </label>
        <Input
          type="search"
          aria-label={TASKS_COPY.search}
          placeholder={TASKS_COPY.searchPlaceholder}
          value={q}
          onChange={(e) => onQ(e.target.value)}
          className="w-64"
        />
      </div>
      {isPending ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4" aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title={TASKS_COPY.loadFailed}
          description={TASKS_COPY.retryHint}
          onRetry={() => void refetch()}
        />
      ) : data.length === 0 ? (
        <EmptyState title={TASKS_COPY.emptyBoard} description={TASKS_COPY.emptyBoardHint} />
      ) : (
        <TicketBoard
          tickets={data}
          users={users.data ?? []}
          onMove={move}
          busy={update.isPending}
        />
      )}
    </>
  );
}
