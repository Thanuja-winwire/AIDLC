import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { api } from "../../api/client";
import type { NotificationList } from "../../api/types";
import { Button, EmptyState, PageHeader, Spinner } from "../../components/ui/ui";
import { formatDateTime } from "../../lib/format";

export default function Notifications() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api<NotificationList>("/notifications"),
    refetchInterval: 30_000,
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["notifications"] });
  const readOne = useMutation({ mutationFn: (id: string) => api(`/notifications/${id}/read`, { method: "POST" }), onSuccess: refresh });
  const readAll = useMutation({ mutationFn: () => api("/notifications/read-all", { method: "POST" }), onSuccess: refresh });

  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle={data ? `${data.unread_count} unread` : undefined}
        action={
          data && data.unread_count > 0 ? (
            <Button variant="secondary" loading={readAll.isPending} onClick={() => readAll.mutate()}>
              Mark all read
            </Button>
          ) : undefined
        }
      />
      {isLoading ? (
        <Spinner />
      ) : !data?.items.length ? (
        <EmptyState title="You're all caught up" hint="Updates about your requests, deliveries and account will appear here." />
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
          {data.items.map((n) => (
            <li key={n.id} className={`flex items-start gap-3 px-4 py-3 ${n.is_read ? "" : "bg-brand-50/50"}`}>
              <Bell className={`mt-0.5 h-4 w-4 shrink-0 ${n.is_read ? "text-slate-300" : "text-brand-600"}`} />
              <div className="flex-1">
                <p className={`text-sm ${n.is_read ? "text-slate-500" : "text-slate-800"}`}>{n.message}</p>
                <p className="mt-0.5 text-xs text-slate-400">{formatDateTime(n.created_at)}</p>
              </div>
              {!n.is_read && (
                <button onClick={() => readOne.mutate(n.id)} className="text-xs font-medium text-brand-600 hover:underline">
                  Mark read
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
