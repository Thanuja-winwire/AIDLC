import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Loader2, UserPlus, Users } from "lucide-react";
import { createUser, listUsers, setUserActive } from "../api/users";

const ROLE_LABEL = { staff: "Staff", delivery_partner: "Delivery partner" };
const EMPTY_FORM = { name: "", email: "", phone: "", password: "", role: "staff" };
const input =
  "mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500";

function validate(f) {
  const errors = {};
  if (!f.name.trim()) errors.name = "Name is required";
  if (!/^[^\s@]+@[^\s@.]+\.[^\s@]+$/.test(f.email)) errors.email = "Enter a valid email";
  if (f.password.length < 8) errors.password = "Use at least 8 characters";
  return errors;
}

function CreateForm() {
  const qc = useQueryClient();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const mutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      setForm(EMPTY_FORM);
      void qc.invalidateQueries({ queryKey: ["users"] });
    },
  });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length === 0) mutation.mutate(form);
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Create account"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <UserPlus size={18} className="text-indigo-600" /> New account
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">
          Name
          <input className={input} value={form.name} onChange={set("name")} />
          {errors.name && <span className="text-xs text-red-600">{errors.name}</span>}
        </label>
        <label className="text-sm font-medium">
          Email
          <input className={input} type="email" value={form.email} onChange={set("email")} />
          {errors.email && <span className="text-xs text-red-600">{errors.email}</span>}
        </label>
        <label className="text-sm font-medium">
          Phone
          <input className={input} value={form.phone} onChange={set("phone")} />
        </label>
        <label className="text-sm font-medium">
          Role
          <select className={input} value={form.role} onChange={set("role")}>
            <option value="staff">Staff</option>
            <option value="delivery_partner">Delivery partner</option>
          </select>
        </label>
        <label className="text-sm font-medium sm:col-span-2">
          Temporary password
          <input
            className={input}
            type="password"
            value={form.password}
            onChange={set("password")}
          />
          {errors.password && <span className="text-xs text-red-600">{errors.password}</span>}
        </label>
      </div>
      {mutation.isError && (
        <p role="alert" className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {mutation.error.message}
        </p>
      )}
      <button
        type="submit"
        disabled={mutation.isPending}
        className="mt-4 inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
      >
        {mutation.isPending && <Loader2 size={14} className="animate-spin" />}
        Create account
      </button>
    </form>
  );
}

function Badge({ active }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
        active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
      }`}
    >
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function UserRow({ user }) {
  const qc = useQueryClient();
  const toggle = useMutation({
    mutationFn: () => setUserActive(user.id, !user.is_active),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
  return (
    <tr className="hover:bg-slate-50">
      <td className="px-4 py-3 font-medium">{user.name}</td>
      <td className="px-4 py-3 text-slate-600">{user.email}</td>
      <td className="px-4 py-3">{ROLE_LABEL[user.role] || user.role}</td>
      <td className="px-4 py-3">
        <Badge active={user.is_active} />
      </td>
      <td className="px-4 py-3 text-right">
        <button
          onClick={() => toggle.mutate()}
          disabled={toggle.isPending}
          className={`rounded-md border px-3 py-1 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60 ${
            user.is_active
              ? "border-red-200 text-red-700 hover:bg-red-50"
              : "border-slate-300 text-slate-700 hover:bg-slate-100"
          }`}
        >
          {user.is_active ? "Deactivate" : "Activate"}
        </button>
        {toggle.isError && (
          <p role="alert" className="mt-1 text-xs text-red-600">
            {toggle.error.message}
          </p>
        )}
      </td>
    </tr>
  );
}

export default function UsersPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["users"],
    queryFn: listUsers,
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Staff and delivery partners</h1>
        <p className="mt-1 text-sm text-slate-500">Create accounts and control who can sign in.</p>
      </div>
      <CreateForm />
      {isLoading && (
        <div role="status" aria-label="Loading users" className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-200" />
          ))}
        </div>
      )}
      {isError && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">Could not load users</p>
            <p className="text-sm">{error.message}</p>
            <button
              onClick={() => refetch()}
              className="mt-2 rounded-md bg-red-600 px-3 py-1 text-sm font-medium text-white hover:bg-red-700"
            >
              Try again
            </button>
          </div>
        </div>
      )}
      {Array.isArray(data) && data.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Users className="mx-auto text-slate-400" size={28} />
          <p className="mt-3 font-medium">No staff or delivery partners yet</p>
          <p className="text-sm text-slate-500">Use the form above to create the first account.</p>
        </div>
      )}
      {Array.isArray(data) && data.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((u) => (
                <UserRow key={u.id} user={u} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
