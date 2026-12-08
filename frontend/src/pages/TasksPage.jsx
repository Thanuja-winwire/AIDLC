import { useState } from "react";
import TaskCard from "../components/TaskCard";
import { useCompleteTask, useMyTasks } from "../hooks/useTasks";

/** Delivery partner's task list (route /tasks). */
export default function TasksPage() {
  const tasks = useMyTasks();
  const complete = useCompleteTask();
  const [activeId, setActiveId] = useState(null);

  function handleComplete(id) {
    setActiveId(id);
    complete.mutate(id);
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">My pickups and deliveries</h1>
        <p className="mt-1 text-sm text-slate-500">Tasks assigned to you. Mark each one completed when it is done.</p>
      </header>

      {tasks.isLoading && (
        <div className="flex items-center gap-2 text-sm text-slate-500" role="status">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600" aria-hidden="true" />
          Loading your tasks…
        </div>
      )}
      {tasks.isError && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {"Could not load your tasks. "}
          {tasks.error.message}
        </p>
      )}
      {tasks.isSuccess && tasks.data.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center">
          <p className="text-sm font-medium text-slate-700">No tasks assigned yet</p>
          <p className="mt-1 text-sm text-slate-500">New pickups and deliveries will appear here.</p>
        </div>
      )}
      {tasks.isSuccess && tasks.data.length > 0 && (
        <ul className="space-y-4">
          {tasks.data.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onComplete={handleComplete}
              pending={complete.isPending && activeId === task.id}
              error={complete.isError && activeId === task.id ? complete.error.message : null}
            />
          ))}
        </ul>
      )}
    </main>
  );
}
