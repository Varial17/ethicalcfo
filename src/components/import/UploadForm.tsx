"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import type { ImportResult } from "@/types/task";

export function UploadForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);

  async function submit() {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/import", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
      setResult(json as ImportResult);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-4">
      <label
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-10 text-center ${
          file
            ? "border-brand-500 bg-brand-50"
            : "border-slate-300 bg-white hover:border-brand-400 hover:bg-brand-50/40"
        }`}
      >
        <Upload className="h-6 w-6 text-brand-700" />
        <div className="text-sm">
          {file ? (
            <>
              <span className="font-medium text-brand-800">{file.name}</span>
              <span className="text-slate-500">
                {" "}· {(file.size / 1024 / 1024).toFixed(2)} MB
              </span>
            </>
          ) : (
            <>
              <span className="font-medium text-slate-800">Drop a CSV or click to browse</span>
              <div className="text-xs text-slate-500">
                Use ClickUp&apos;s native CSV export
              </div>
            </>
          )}
        </div>
        <input
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </label>

      <button
        onClick={submit}
        disabled={!file || busy}
        className="inline-flex items-center gap-2 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Importing…
          </>
        ) : (
          <>Upload &amp; import</>
        )}
      </button>

      {error && (
        <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="space-y-2 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm">
          <div className="flex items-center gap-2 font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4" /> Imported {result.inserted.toLocaleString()} of{" "}
            {result.totalRows.toLocaleString()} rows
          </div>
          {result.errors.length > 0 && (
            <details className="text-xs text-emerald-900">
              <summary className="cursor-pointer">
                {result.errors.length} row{result.errors.length === 1 ? "" : "s"} skipped
              </summary>
              <ul className="mt-2 list-disc pl-4">
                {result.errors.slice(0, 25).map((e, i) => (
                  <li key={i}>
                    Row {e.row}: {e.reason}
                  </li>
                ))}
                {result.errors.length > 25 && (
                  <li>…and {result.errors.length - 25} more</li>
                )}
              </ul>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
