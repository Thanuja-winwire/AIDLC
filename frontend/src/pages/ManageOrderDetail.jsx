import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import PaymentForm from "../components/PaymentForm";
import AssignmentPanel from "../components/AssignmentPanel";
import StatusControl from "../components/StatusControl";
import ScheduleForm from "../components/ScheduleForm";
import StatusHistory from "../components/StatusHistory";

/**
 * Staff order page (route /manage/orders/:id). US-5 adds the status, schedule and history sections;
 * US-6 provides the payment form and the assignment panel.
 */
export default function ManageOrderDetail() {
  const { id } = useParams();
  const orderId = Number(id);
  const order = useQuery({ queryKey: ["order", orderId], queryFn: () => api(`/orders/${orderId}`) });

  if (order.isLoading) return <p className="p-8 text-sm text-slate-500">Loading order…</p>;
  if (order.isError)
    return (
      <p role="alert" className="m-8 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
        {order.error.message}
      </p>
    );

  const data = order.data;
  const cancelled = data.status === "Cancelled";
  const finished = cancelled || data.status === "Delivered";

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Order #{data.id}</h1>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">{data.status}</span>
      </header>
      <StatusControl orderId={orderId} status={data.status} allowedNext={data.allowed_next} />
      <ScheduleForm key={`${data.pickup_date}-${data.delivery_date}-${data.pickup_window}-${data.delivery_window}`} orderId={orderId} order={data} disabled={finished} />
      <PaymentForm orderId={orderId} disabled={cancelled} />
      <AssignmentPanel orderId={orderId} tasks={data.tasks ?? []} disabled={cancelled} />
      <StatusHistory history={data.history ?? []} />
    </main>
  );
}
