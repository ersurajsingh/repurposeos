"use client";

import { useState } from "react";
import type { CampaignResult } from "@/lib/schemas/campaign";

interface ExportButtonProps {
  result: CampaignResult;
}

export function ExportButton({ result }: ExportButtonProps) {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      // Dynamic import to keep JSZip out of the server bundle
      const { buildCampaignZip } = await import("@/lib/export/campaign-export");
      const blob = await buildCampaignZip(result);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const slug = (result.sourceTitle ?? "campaign")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 40);
      a.download = `repurposeos-${slug}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Export failed:", err);
      alert("Export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={exporting}
      className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-900/30"
    >
      {exporting ? (
        <>
          <span className="animate-spin inline-block">⟳</span>
          Exporting...
        </>
      ) : (
        <>
          <span>⬇</span>
          Export Campaign
        </>
      )}
    </button>
  );
}
