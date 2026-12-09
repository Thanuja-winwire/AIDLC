import { useCallback, useEffect, useState } from "react";
import { downloadCertificatePdf, getMyCertificates } from "../../api/endpoints";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import Spinner from "../../components/ui/Spinner";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function Certificates() {
  const [certs, setCerts] = useState(null);
  const [error, setError] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [downloadError, setDownloadError] = useState(null);

  const load = useCallback(() => {
    setError(null);
    setCerts(null);
    getMyCertificates().then(setCerts, (e) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function download(cert) {
    setDownloadingId(cert.id);
    setDownloadError(null);
    try {
      const blob = await downloadCertificatePdf(cert.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${cert.certificate_code}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setDownloadError(e.message);
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <section>
      <h1 className="text-2xl font-semibold tracking-tight">My certificates</h1>
      <p className="mt-1 text-sm text-slate-500">
        Certificates are issued automatically when you complete a course.
      </p>

      <div className="mt-6 space-y-4">
        {downloadError && <ErrorState message={downloadError} />}
        {error && <ErrorState message={error} onRetry={load} />}
        {!error && certs === null && <Spinner label="Loading certificates" />}
        {certs && certs.length === 0 && (
          <EmptyState
            icon="🎓"
            title="No certificates yet"
            description="Finish all lessons and pass the assessment of a course to earn your first certificate."
          />
        )}
        {certs &&
          certs.map((cert) => (
            <Card
              key={cert.id}
              className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold">{cert.course_title}</h2>
                  <Badge tone="success">Earned</Badge>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  Issued {formatDate(cert.issued_at)} · ID{" "}
                  <span className="font-mono text-slate-700">{cert.certificate_code}</span>
                </p>
              </div>
              <Button disabled={downloadingId === cert.id} onClick={() => download(cert)}>
                {downloadingId === cert.id ? "Preparing…" : "Download PDF"}
              </Button>
            </Card>
          ))}
      </div>
    </section>
  );
}
