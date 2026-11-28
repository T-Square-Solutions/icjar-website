"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Maximize2, Printer, Archive, Calendar, X, FileText } from "lucide-react";
import { getMonthName, formatBytes } from "@/lib/constants";

export interface TimetableData {
  id: string;
  title: string;
  month: number;
  year: number;
  fileUrl: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  orientation: string;
}

export function TimetableViewer({
  timetable,
  showArchiveLink = true,
}: {
  timetable: TimetableData | null;
  showArchiveLink?: boolean;
}) {
  const [fullScreen, setFullScreen] = useState(false);

  if (!timetable) {
    return (
      <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-white p-10 text-center shadow-sm">
        <FileText className="mx-auto h-10 w-10 text-emerald-700/50" />
        <h3 className="mt-3 font-serif text-xl font-semibold text-emerald-950">
          No Monthly Prayer Timetable Published Yet
        </h3>
        <p className="mt-1 text-sm text-emerald-900/65">
          Administrators can upload this month&apos;s JPG, PNG, or PDF prayer flyer in the Admin Dashboard.
        </p>
        {showArchiveLink && (
          <Link
            href="/monthly-timetable/archive"
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-emerald-900/15 px-4 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50 transition"
          >
            <Archive className="h-4 w-4" />
            View Previous Timetables
          </Link>
        )}
      </div>
    );
  }

  const isPdf = timetable.fileType === "application/pdf" || timetable.fileUrl.endsWith(".pdf");
  const monthLabel = `${getMonthName(timetable.month)} ${timetable.year}`;
  const downloadUrl = `${timetable.fileUrl}${timetable.fileUrl.includes("?") ? "&" : "?"}download=1`;

  const handlePrint = () => {
    if (isPdf) {
      const win = window.open(timetable.fileUrl, "_blank");
      if (win) {
        win.addEventListener("load", () => win.print());
      }
    } else {
      window.print();
    }
  };

  return (
    <>
      <div className="overflow-hidden rounded-3xl border border-emerald-900/10 bg-white shadow-lg shadow-emerald-950/5">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-900/10 bg-gradient-to-r from-emerald-950 to-emerald-900 px-6 py-4 text-white no-print">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c59b38]/20 border border-[#e4be63]/40 px-3 py-1 text-xs font-semibold text-[#f3d88e]">
              <Calendar className="h-3.5 w-3.5" />
              {monthLabel}
            </span>
            <div>
              <h3 className="font-serif text-lg font-bold leading-snug">{timetable.title}</h3>
              <p className="text-xs text-emerald-100/75">
                {isPdf ? "PDF Flyer" : "Image Flyer"} • {formatBytes(timetable.fileSize)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFullScreen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              View Full Size
            </button>
            <a
              href={downloadUrl}
              download={timetable.fileName}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#c59b38] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#b58c2e] transition"
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </a>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
          </div>
        </div>

        {/* Flyer Display Container */}
        <div className="bg-stone-100/70 p-4 sm:p-6 flex justify-center">
          {isPdf ? (
            <div className="w-full max-w-4xl overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm">
              <iframe
                src={`${timetable.fileUrl}#view=FitH`}
                title={timetable.title}
                className="h-[540px] sm:h-[680px] w-full"
              />
            </div>
          ) : (
            <div
              className={`overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm ${
                timetable.orientation === "LANDSCAPE" ? "max-w-5xl w-full" : "max-w-2xl w-full"
              }`}
            >
              <img
                src={timetable.fileUrl}
                alt={timetable.title}
                onClick={() => setFullScreen(true)}
                className="w-full h-auto cursor-zoom-in object-contain"
              />
            </div>
          )}
        </div>

        {/* Bottom bar */}
        {showArchiveLink && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-emerald-900/10 bg-white px-6 py-3.5 text-sm no-print">
            <span className="text-emerald-900/70">
              Official masjid-published timetable for <strong>{monthLabel}</strong>.
            </span>
            <Link
              href="/monthly-timetable/archive"
              className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 hover:text-emerald-950 transition"
            >
              <Archive className="h-4 w-4" />
              View Previous Timetables →
            </Link>
          </div>
        )}
      </div>

      {/* Full Screen Modal */}
      {fullScreen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/90 p-4 backdrop-blur-sm no-print">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between pb-3 text-white">
            <div>
              <p className="font-serif text-lg font-bold">{timetable.title}</p>
              <p className="text-xs text-white/70">{monthLabel}</p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={downloadUrl}
                download={timetable.fileName}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#c59b38] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#b58c2e]"
              >
                <Download className="h-4 w-4" />
                Download
              </a>
              <button
                type="button"
                onClick={() => setFullScreen(false)}
                className="rounded-xl bg-white/15 p-2 text-white hover:bg-white/25"
                aria-label="Close full size preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
          <div className="mx-auto flex-1 w-full max-w-6xl overflow-auto rounded-2xl bg-white/5 flex items-center justify-center p-2">
            {isPdf ? (
              <iframe
                src={timetable.fileUrl}
                title={timetable.title}
                className="h-full w-full rounded-xl bg-white"
              />
            ) : (
              <img
                src={timetable.fileUrl}
                alt={timetable.title}
                className="max-h-full max-w-full object-contain rounded-xl"
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}

