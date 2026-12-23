"use client";
import { FileText } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api/api";
import { Button } from "../common/ui";

export function ReportButton({ slug }: { slug: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  async function open() {
    setLoading(true);
    setError(false);
    try {
      const { url } = await api<{ url: string }>(`/public/vehicles/${slug}/report`);
      window.open(url, "_blank", "noopener");
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }
  return (
    <div>
      <Button variant="outline" size="sm" onClick={open} loading={loading}>
        <FileText className="h-4 w-4" aria-hidden /> Download full report (PDF)
      </Button>
      {error && <p className="mt-1 text-xs text-danger">The report is not available right now.</p>}
    </div>
  );
}
