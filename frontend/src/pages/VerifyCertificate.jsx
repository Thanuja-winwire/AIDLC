import { BadgeCheck, Search, ShieldX } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import client from "../api/client";
import { Button, Card, Spinner } from "../components/ui";

export default function VerifyCertificate() {
  const { code: routeCode } = useParams();
  const navigate = useNavigate();
  const [input, setInput] = useState(routeCode || "");
  const [state, setState] = useState({ status: "idle" });

  useEffect(() => {
    if (!routeCode) {
      setState({ status: "idle" });
      return;
    }
    setInput(routeCode);
    setState({ status: "loading" });
    client
      .get(`/certificates/verify/${encodeURIComponent(routeCode)}`)
      .then((res) => setState({ status: "valid", data: res.data }))
      .catch((e) => setState({ status: e.response?.status === 404 ? "notfound" : "error" }));
  }, [routeCode]);

  function submit(e) {
    e.preventDefault();
    const value = input.trim();
    if (value) navigate(`/verify/${encodeURIComponent(value)}`);
  }

  return (
    <section className="mx-auto max-w-xl space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-slate-900">Verify a certificate</h1>
        <p className="mt-1 text-sm text-slate-500">Enter the certificate ID to confirm it is genuine.</p>
      </div>
      <form onSubmit={submit} className="flex gap-2">
        <label htmlFor="verify-code" className="sr-only">
          Certificate ID
        </label>
        <input
          id="verify-code"
          data-testid="verify-code-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. 3F9A1C2B7D4E5F60"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
        <Button type="submit" data-testid="verify-submit-button">
          <Search className="h-4 w-4" aria-hidden="true" />
          Verify
        </Button>
      </form>

      {state.status === "loading" && (
        <div className="flex justify-center py-6">
          <Spinner />
        </div>
      )}
      {state.status === "valid" && (
        <div data-testid="verify-result">
          <Card className="border-green-200 bg-green-50">
            <div className="flex items-start gap-3">
              <BadgeCheck className="h-6 w-6 text-green-600" aria-hidden="true" />
              <div>
                <p className="font-semibold text-green-800">Valid certificate</p>
                <p className="mt-2 text-sm text-slate-700">
                  <span className="font-medium">{state.data.student_name}</span> completed{" "}
                  <span className="font-medium">{state.data.course_title}</span>
                  {state.data.issued_at ? ` on ${new Date(state.data.issued_at).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}` : ""}.
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}
      {state.status === "notfound" && (
        <div data-testid="verify-notfound">
          <Card className="border-red-200 bg-red-50">
            <div className="flex items-start gap-3">
              <ShieldX className="h-6 w-6 text-red-600" aria-hidden="true" />
              <div>
                <p className="font-semibold text-red-800">Certificate not found</p>
                <p className="mt-1 text-sm text-slate-700">Check the ID and try again.</p>
              </div>
            </div>
          </Card>
        </div>
      )}
      {state.status === "error" && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Could not verify right now. Please try again.
        </div>
      )}
    </section>
  );
}
