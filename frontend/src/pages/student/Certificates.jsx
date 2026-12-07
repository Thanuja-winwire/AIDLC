import { Award, Copy, Download } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import client, { errorMessage } from "../../api/client";
import { Badge, Button, Card, EmptyState, ErrorBanner, Spinner } from "../../components/ui";

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) : "";
}

export default function Certificates() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  const load = useCallback(() => {
    setError("");
    setItems(null);
    client
      .get("/certificates/me")
      .then((res) => setItems(res.data))
      .catch((e) => setError(errorMessage(e, "Could not load your certificates.")));
  }, []);

  useEffect(load, [load]);

  async function download(cert) {
    try {
      const res = await client.get(`/certificates/${cert.code}/download`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `certificate-${cert.code}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(errorMessage(e, "Could not download the certificate."));
    }
  }

  async function copy(code) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
    } catch {
      setCopied("");
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">My certificates</h1>
        <p className="mt-1 text-sm text-slate-500">Finish every lesson, quiz and assignment in a course to earn its certificate.</p>
      </div>
      <ErrorBanner message={error} onRetry={load} />
      {items === null && !error && (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      )}
      {items && items.length === 0 && (
        <EmptyState
          icon={Award}
          title="No certificates yet"
          text="Complete a course at 100% and your certificate will appear here automatically."
        />
      )}
      {items && items.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2" data-testid="certificate-list">
          {items.map((c) => (
            <li key={c.code}>
              <Card className="flex h-full flex-col gap-3">
                <div className="flex items-start gap-3">
                  <div className="rounded-full bg-indigo-50 p-2 text-indigo-600">
                    <Award className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-slate-900">{c.course_title}</h2>
                    <p className="text-xs text-slate-500">Issued {formatDate(c.issued_at)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone="indigo">ID</Badge>
                  <code className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-700" data-testid="certificate-code">
                    {c.code}
                  </code>
                  <button
                    type="button"
                    onClick={() => copy(c.code)}
                    className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                    aria-label={`Copy certificate ID ${c.code}`}
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  </button>
                  {copied === c.code && <span className="text-xs text-green-600">Copied</span>}
                </div>
                <Button className="mt-auto self-start" onClick={() => download(c)} data-testid="certificate-download-button">
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download PDF
                </Button>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
