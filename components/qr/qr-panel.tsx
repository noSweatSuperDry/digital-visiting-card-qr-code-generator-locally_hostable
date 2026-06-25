"use client";

import { Download, Loader2, QrCode, RefreshCw } from "lucide-react";
import { useState } from "react";
import {
  canDownloadQrAsset,
  getQrPrimaryActionLabel
} from "@/components/qr/qr-panel-utils";

type QrPanelProps = {
  userId: string;
  publicUrl: string;
  initialQrCodeUrl?: string | null;
  compact?: boolean;
};

export function QrPanel({
  userId,
  publicUrl,
  initialQrCodeUrl,
  compact = false
}: QrPanelProps) {
  const [pngDataUrl, setPngDataUrl] = useState(initialQrCodeUrl || "");
  const [svg, setSvg] = useState("");
  const [status, setStatus] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  async function generateQr() {
    setIsGenerating(true);
    setStatus("");

    try {
      const response = await fetch(`/api/users/${userId}/qr`, {
        method: "POST"
      });
      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.error || "QR generation failed.");
      }

      setPngDataUrl(json.pngDataUrl);
      setSvg(json.svg);
      setStatus("QR code ready.");
      return {
        pngDataUrl: json.pngDataUrl as string,
        svg: json.svg as string
      };
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "QR generation failed.");
      return null;
    } finally {
      setIsGenerating(false);
    }
  }

  function downloadFile(content: string, filename: string, type: string) {
    const href =
      type === "image/png"
        ? content
        : URL.createObjectURL(new Blob([content], { type }));
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = filename;
    anchor.click();

    if (type !== "image/png") {
      URL.revokeObjectURL(href);
    }
  }

  async function downloadPng() {
    if (pngDataUrl) {
      downloadFile(pngDataUrl, "card-qr.png", "image/png");
      return;
    }

    const generated = await generateQr();

    if (generated?.pngDataUrl) {
      downloadFile(generated.pngDataUrl, "card-qr.png", "image/png");
    }
  }

  async function downloadSvg() {
    if (svg) {
      downloadFile(svg, "card-qr.svg", "image/svg+xml");
      return;
    }

    const generated = await generateQr();

    if (generated?.svg) {
      downloadFile(generated.svg, "card-qr.svg", "image/svg+xml");
    }
  }

  return (
    <section className="grid gap-5 rounded-lg border border-[rgba(20,33,61,0.12)] bg-white/80 p-5">
      <div>
        <h1 className="text-2xl font-black">QR Code</h1>
        <a
          className="mt-2 block break-all text-sm font-bold text-mint underline decoration-2 underline-offset-4"
          href={publicUrl}
          rel="noreferrer"
          target="_blank"
        >
          {publicUrl}
        </a>
        <p className="mt-2 text-xs font-semibold text-amber-700">
          This QR follows the current public slug; old slugs redirect after profile
          changes.
        </p>
      </div>

      <div
        className={
          compact
            ? "grid gap-5"
            : "grid gap-5 md:grid-cols-[260px_1fr] md:items-center"
        }
      >
        <div className="grid aspect-square place-items-center rounded-lg border border-[rgba(20,33,61,0.12)] bg-paper p-4">
          {pngDataUrl ? (
            <img alt="Card QR code" className="size-full object-contain" src={pngDataUrl} />
          ) : (
            <QrCode className="text-slate-400" aria-hidden size={96} />
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            className="btn btn-primary"
            disabled={isGenerating}
            onClick={generateQr}
            type="button"
          >
            {isGenerating ? (
              <Loader2 aria-hidden className="animate-spin" size={18} />
            ) : pngDataUrl ? (
              <RefreshCw aria-hidden size={18} />
            ) : (
              <QrCode aria-hidden size={18} />
            )}
            {getQrPrimaryActionLabel(Boolean(pngDataUrl))}
          </button>

          <button
            className="btn btn-secondary"
            disabled={!canDownloadQrAsset(pngDataUrl, isGenerating)}
            onClick={downloadPng}
            type="button"
          >
            <Download aria-hidden size={18} />
            PNG
          </button>

          <button
            className="btn btn-secondary"
            disabled={!canDownloadQrAsset(svg, isGenerating)}
            onClick={downloadSvg}
            type="button"
          >
            <Download aria-hidden size={18} />
            SVG
          </button>
        </div>
      </div>

      {status ? <p className="text-sm font-bold text-slate-700">{status}</p> : null}
    </section>
  );
}
