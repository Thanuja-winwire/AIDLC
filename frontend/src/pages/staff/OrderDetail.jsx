import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../../api.js";
import AssignPartner from "../../components/AssignPartner.jsx";
import { Alert, Card, Spinner } from "../../components/ui.jsx";

// Minimal staff order page hosting the partner-assignment panel.
// Other staff stories extend this page with their own sections.
export default function OrderDetail() {
  const { orderId } = useParams();
  const [tasks, setTasks] = useState([]);
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [t, p] = await Promise.all([
        api.get(`/api/tasks?order_id=${orderId}`),
        api.get("/api/tasks/partners"),
      ]);
      setTasks(t);
      setPartners(p);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    load();
  }, [load]);

  function handleAssigned(updated) {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  return (
    <>
      <div className="page-head">
        <h1>Order #{orderId}</h1>
        <p className="muted">Assign a delivery partner to each pickup and delivery task.</p>
      </div>
      <Card>
        <h2>Pickup &amp; delivery tasks</h2>
        {loading && <Spinner />}
        {error && <Alert kind="error">{error}</Alert>}
        {!loading && !error && tasks.length === 0 && (
          <div className="empty">
            <div className="empty-icon" aria-hidden="true">📭</div>
            <strong>No tasks yet</strong>
            <p className="muted">Tasks appear once the order has been placed.</p>
          </div>
        )}
        {!loading &&
          tasks.map((task) => (
            <div className="task-row" key={task.id}>
              <div className="task-info">
                <strong style={{ textTransform: "capitalize" }}>{task.type}</strong>{" "}
                <span className={`badge badge-${task.status}`}>{task.status}</span>
              </div>
              <AssignPartner task={task} partners={partners} onAssigned={handleAssigned} />
            </div>
          ))}
      </Card>
    </>
  );
}
