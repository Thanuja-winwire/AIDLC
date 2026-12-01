import { CheckCircle2, HeartHandshake } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError } from "../../api/client";
import type { Role } from "../../api/types";
import { Button, ErrorBanner, Field } from "../../components/ui/ui";

const ROLES: { value: Exclude<Role, "ADMIN">; title: string; hint: string }[] = [
  { value: "DONOR", title: "Donor", hint: "Restaurant or grocery store with surplus food" },
  { value: "NGO", title: "NGO", hint: "Organisation that distributes food" },
  { value: "VOLUNTEER", title: "Volunteer", hint: "Deliver food between donors and NGOs" },
];

export default function Register() {
  const [role, setRole] = useState<Exclude<Role, "ADMIN">>("DONOR");
  const [form, setForm] = useState({ email: "", password: "", org_name: "", contact_name: "", phone: "", address: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<"pending" | "active" | null>(null);

  const isOrg = role !== "VOLUNTEER";
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setErrors({});
    if (form.password.length < 8) return setErrors({ password: "Use at least 8 characters" });
    setBusy(true);
    try {
      await api("/auth/register", {
        body: {
          email: form.email,
          password: form.password,
          role,
          org_name: isOrg ? form.org_name : undefined,
          address: isOrg ? form.address : undefined,
          contact_name: form.contact_name || undefined,
          phone: form.phone || undefined,
        },
      });
      setDone(isOrg ? "pending" : "active");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        const fields = (err.details?.fields ?? {}) as Record<string, string>;
        setErrors(fields);
      } else setError("Registration failed");
    } finally {
      setBusy(false);
    }
  };

  if (done)
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-card">
          <CheckCircle2 className="mx-auto h-12 w-12 text-brand-600" />
          <h1 className="mt-4">Registration received</h1>
          <p className="mt-2 text-sm text-slate-600">
            {done === "pending"
              ? "An administrator will review your account. You can sign in once it has been approved."
              : "Your account is ready. You can sign in now."}
          </p>
          <Link to="/login" className="mt-6 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
            Go to sign in
          </Link>
        </div>
      </div>
    );

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-slate-100 px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 rounded-2xl bg-brand-600 p-3 text-white shadow-card">
            <HeartHandshake className="h-8 w-8" />
          </div>
          <h1>Create your account</h1>
        </div>
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <ErrorBanner message={error} />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {ROLES.map((r) => (
              <button
                type="button"
                key={r.value}
                onClick={() => setRole(r.value)}
                className={`rounded-xl border p-3 text-left transition ${
                  role === r.value ? "border-brand-500 bg-brand-50 ring-2 ring-brand-500/30" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <p className="text-sm font-semibold">{r.title}</p>
                <p className="mt-0.5 text-xs text-slate-500">{r.hint}</p>
              </button>
            ))}
          </div>
          {isOrg && (
            <Field label="Organisation name" error={errors.org_name}>
              <input className="field" required value={form.org_name} onChange={set("org_name")} />
            </Field>
          )}
          <Field label={isOrg ? "Contact person" : "Full name"} error={errors.contact_name}>
            <input className="field" required={!isOrg} value={form.contact_name} onChange={set("contact_name")} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Email" error={errors.email}>
              <input className="field" type="email" required value={form.email} onChange={set("email")} />
            </Field>
            <Field label="Phone" error={errors.phone}>
              <input className="field" value={form.phone} onChange={set("phone")} />
            </Field>
          </div>
          {isOrg && (
            <Field label="Address" error={errors.address}>
              <input className="field" required value={form.address} onChange={set("address")} />
            </Field>
          )}
          <Field label="Password" error={errors.password} hint="At least 8 characters">
            <input className="field" type="password" required value={form.password} onChange={set("password")} />
          </Field>
          <Button type="submit" loading={busy} className="w-full">
            Create account
          </Button>
          <p className="text-center text-sm text-slate-500">
            Already registered?{" "}
            <Link to="/login" className="font-medium text-brand-600 hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
