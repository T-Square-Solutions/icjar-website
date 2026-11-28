"use client";

import { useEffect, useState } from "react";
import { MONTHS, getMonthName, formatBytes } from "@/lib/constants";
import {
  Save,
  Plus,
  Trash2,
  RefreshCw,
  CheckCircle2,
  Upload,
  Eye,
  Archive,
  RotateCcw,
  Edit3,
  FileText,
} from "lucide-react";

interface PrayerTiming {
  id?: string;
  name: string;
  category: string;
  adhanTime: string;
  iqamahTime: string;
  notes: string;
  sortOrder: number;
  isActive: boolean;
}

interface Timetable {
  id: string;
  title: string;
  month: number;
  year: number;
  fileUrl: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  orientation: string;
  status: string;
  publishAt: string;
  isCurrent: boolean;
}

export default function AdminPrayerTimesPage() {
  // ---- Prayer timings state ----
  const [timings, setTimings] = useState<PrayerTiming[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fetchingApi, setFetchingApi] = useState(false);

  // ---- Timetable flyer state ----
  const [timetables, setTimetables] = useState<Timetable[]>([]);
  const [timetablesLoading, setTimetablesLoading] = useState(true);
  const [showUploadForm, setShowUploadForm] = useState(false);

  // Upload form state
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [title, setTitle] = useState("");
  const [orientation, setOrientation] = useState("PORTRAIT");
  const [publishAt, setPublishAt] = useState("");
  const [archivePrevious, setArchivePrevious] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Edit modal state
  const [editing, setEditing] = useState<Timetable | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editMonth, setEditMonth] = useState(1);
  const [editYear, setEditYear] = useState(now.getFullYear());
  const [editFile, setEditFile] = useState<File | null>(null);

  // Shared notice
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // ---- Load data ----
  async function loadTimings() {
    setLoading(true);
    const res = await fetch("/api/prayer-times");
    if (res.ok) setTimings(await res.json());
    setLoading(false);
  }

  async function loadTimetables() {
    setTimetablesLoading(true);
    const res = await fetch("/api/timetables?all=1");
    if (res.ok) setTimetables(await res.json());
    setTimetablesLoading(false);
  }

  useEffect(() => {
    loadTimings();
    loadTimetables();
  }, []);

  // ---- Prayer Timings handlers ----
  function updateRow(index: number, field: keyof PrayerTiming, value: string | boolean | number) {
    setTimings((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  }

  function addRow() {
    setTimings((prev) => [
      ...prev,
      {
        name: "Special Prayer",
        category: "SPECIAL",
        adhanTime: "",
        iqamahTime: "",
        notes: "",
        sortOrder: prev.length + 1,
        isActive: true,
      },
    ]);
  }

  async function deleteRow(index: number) {
    const row = timings[index];
    if (row.id) {
      if (!confirm(`Delete "${row.name}"?`)) return;
      await fetch(`/api/prayer-times?id=${row.id}`, { method: "DELETE" });
    }
    setTimings((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSave() {
    setSaving(true);
    setNotice(null);
    const res = await fetch("/api/prayer-times", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ timings }),
    });
    if (res.ok) {
      setTimings(await res.json());
      setNotice({ type: "success", text: "Prayer timings saved and published!" });
    } else {
      setNotice({ type: "error", text: "Failed to save prayer timings." });
    }
    setSaving(false);
  }

  async function handlePrefillAlAdhan() {
    setFetchingApi(true);
    setNotice(null);
    try {
      const settingsRes = await fetch("/api/setup");
      const settings = await settingsRes.json();
      const city = settings?.aladhanCity || "Jonesboro";
      const country = settings?.aladhanCountry || "US";
      const method = settings?.aladhanMethod || 2;

      const res = await fetch(
        `/api/prayer-times/aladhan?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${method}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AlAdhan fetch failed");

      setTimings((prev) =>
        prev.map((row) => {
          if (row.category !== "DAILY") return row;
          const apiTime = data.timings[row.name];
          return apiTime ? { ...row, adhanTime: apiTime } : row;
        })
      );
      setNotice({
        type: "success",
        text: `Prefilled Adhan times from AlAdhan (${city}, ${country}). Review and click Save Changes!`,
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Could not fetch AlAdhan times.",
      });
    } finally {
      setFetchingApi(false);
    }
  }

  // ---- Timetable flyer handlers ----
  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] || null;
    setFile(selected);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(selected ? URL.createObjectURL(selected) : null);
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setNotice({ type: "error", text: "Please select a JPG, PNG, or PDF flyer file." });
      return;
    }
    setSubmitting(true);
    setNotice(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("month", String(month));
      formData.append("year", String(year));
      formData.append("title", title);
      formData.append("orientation", orientation);
      formData.append("status", "PUBLISHED");
      formData.append("archivePrevious", String(archivePrevious));
      if (publishAt) formData.append("publishAt", publishAt);

      const res = await fetch("/api/timetables", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      setNotice({ type: "success", text: `${data.title} published successfully on the homepage!` });
      setShowUploadForm(false);
      setFile(null);
      setPreviewUrl(null);
      setTitle("");
      await loadTimetables();
    } catch (err) {
      setNotice({ type: "error", text: err instanceof Error ? err.message : "Upload failed" });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRestoreOrPublish(id: string) {
    const res = await fetch(`/api/timetables/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PUBLISHED", isCurrent: true }),
    });
    if (res.ok) {
      setNotice({ type: "success", text: "Timetable set as current active flyer on homepage." });
      loadTimetables();
    }
  }

  async function handleArchive(id: string) {
    const res = await fetch(`/api/timetables/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "ARCHIVED", isCurrent: false }),
    });
    if (res.ok) {
      setNotice({ type: "success", text: "Timetable moved to archive." });
      loadTimetables();
    }
  }

  async function handlePermanentDelete(t: Timetable) {
    if (!confirm(`Permanently delete "${t.title}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/timetables/${t.id}`, { method: "DELETE" });
    if (res.ok) {
      setNotice({ type: "success", text: "Timetable permanently deleted." });
      loadTimetables();
    } else {
      const data = await res.json();
      setNotice({ type: "error", text: data.error || "Delete failed" });
    }
  }

  async function handleEditSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const formData = new FormData();
    formData.append("title", editTitle);
    formData.append("month", String(editMonth));
    formData.append("year", String(editYear));
    if (editFile) formData.append("file", editFile);

    const res = await fetch(`/api/timetables/${editing.id}`, { method: "PATCH", body: formData });
    if (res.ok) {
      setEditing(null);
      setEditFile(null);
      setNotice({ type: "success", text: "Timetable updated." });
      loadTimetables();
    }
  }

  const activeList = timetables.filter((t) => t.status !== "ARCHIVED");
  const archivedList = timetables.filter((t) => t.status === "ARCHIVED");

  return (
    <div className="space-y-10">
      {/* ===== SECTION 1: MONTHLY TIMETABLE FLYER ===== */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-emerald-950">
              Monthly Prayer Timetable & Prayer Times
            </h1>
            <p className="text-sm text-emerald-900/70 mt-1">
              Upload your monthly flyer and manage Jama&apos;ah timings — all in one place.
            </p>
          </div>
        </div>

        {notice && (
          <div
            className={`rounded-xl border p-4 text-sm flex items-center gap-2 ${
              notice.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice.text}</span>
          </div>
        )}

        {/* Upload Banner */}
        <div className="rounded-2xl border-2 border-dashed border-emerald-800/30 bg-emerald-50/60 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-xl font-bold text-emerald-950">
                📅 Monthly Prayer Flyer
              </h2>
              <p className="text-sm text-emerald-900/70 mt-1">
                Upload a JPG, PNG, or PDF flyer. Publishing automatically updates the homepage.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowUploadForm((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition"
            >
              <Upload className="h-4 w-4" />
              {showUploadForm ? "Close Upload Form" : "Upload New Flyer"}
            </button>
          </div>

          {/* Upload Form */}
          {showUploadForm && (
            <form
              onSubmit={handlePublish}
              className="mt-6 rounded-2xl border border-emerald-900/15 bg-white p-6 shadow-sm space-y-5"
            >
              <h3 className="font-serif text-lg font-bold text-emerald-950">
                Upload &amp; Publish Monthly Prayer Flyer
              </h3>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                    Month *
                  </label>
                  <select
                    value={month}
                    onChange={(e) => setMonth(Number(e.target.value))}
                    className="w-full rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm bg-white"
                  >
                    {MONTHS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                    Year *
                  </label>
                  <input
                    type="number"
                    min={2020}
                    max={2100}
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                    Layout Orientation
                  </label>
                  <select
                    value={orientation}
                    onChange={(e) => setOrientation(e.target.value)}
                    className="w-full rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm bg-white"
                  >
                    <option value="PORTRAIT">Portrait</option>
                    <option value="LANDSCAPE">Landscape</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                    Display Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={`${getMonthName(month)} ${year} Prayer Timetable`}
                    className="w-full rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                    Schedule Publish Date (Leave blank for immediate)
                  </label>
                  <input
                    type="datetime-local"
                    value={publishAt}
                    onChange={(e) => setPublishAt(e.target.value)}
                    className="w-full rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1.5">
                  Prayer Flyer File (JPG, JPEG, PNG, or PDF — max 15 MB) *
                </label>
                <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-900/20 bg-emerald-50/40 p-6 cursor-pointer hover:bg-emerald-50 transition">
                  <Upload className="h-7 w-7 text-emerald-700" />
                  <span className="mt-2 text-sm font-medium text-emerald-950">
                    {file ? `${file.name} (${formatBytes(file.size)})` : "Click to select flyer file"}
                  </span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              {previewUrl && file && (
                <div className="rounded-2xl border border-emerald-900/10 bg-stone-50 p-4">
                  <p className="text-xs font-semibold uppercase text-emerald-900/60 mb-2">
                    File Preview
                  </p>
                  {file.type === "application/pdf" ? (
                    <iframe src={previewUrl} title="PDF Preview" className="h-72 w-full rounded-xl bg-white" />
                  ) : (
                    <img src={previewUrl} alt="Flyer preview" className="max-h-80 mx-auto rounded-xl object-contain" />
                  )}
                </div>
              )}

              <label className="flex items-center gap-2 text-sm text-emerald-950">
                <input
                  type="checkbox"
                  checked={archivePrevious}
                  onChange={(e) => setArchivePrevious(e.target.checked)}
                  className="rounded border-emerald-900/30 text-emerald-900"
                />
                Automatically move previous months&apos; flyers into the archive
              </label>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-emerald-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  {submitting ? "Uploading..." : "Publish Timetable"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowUploadForm(false)}
                  className="rounded-xl border border-emerald-900/20 px-5 py-2.5 text-sm font-medium text-emerald-900 hover:bg-white"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Active Timetables */}
        <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm space-y-4">
          <h2 className="font-serif text-xl font-bold text-emerald-950">
            Active &amp; Scheduled Timetables
          </h2>
          {timetablesLoading ? (
            <p className="text-sm text-emerald-900/60">Loading...</p>
          ) : activeList.length === 0 ? (
            <p className="text-sm text-emerald-900/60">No active timetables. Upload a flyer above.</p>
          ) : (
            <div className="divide-y divide-emerald-900/10">
              {activeList.map((t) => (
                <div key={t.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-xl bg-emerald-900/10 flex items-center justify-center text-emerald-800">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-emerald-950">{t.title}</p>
                        {t.isCurrent && (
                          <span className="rounded-full bg-[#c59b38]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#8c6712]">
                            ✓ Live on Homepage
                          </span>
                        )}
                        {t.status === "SCHEDULED" && (
                          <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-semibold text-blue-800">
                            Scheduled
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-emerald-900/65">
                        {getMonthName(t.month)} {t.year} • {formatBytes(t.fileSize)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href={t.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-900/15 px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-50"
                    >
                      <Eye className="h-3.5 w-3.5" /> Preview
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(t);
                        setEditTitle(t.title);
                        setEditMonth(t.month);
                        setEditYear(t.year);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-900/15 px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit / Replace
                    </button>
                    <button
                      type="button"
                      onClick={() => handleArchive(t.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                    >
                      <Archive className="h-3.5 w-3.5" /> Archive
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Archived Timetables */}
        {archivedList.length > 0 && (
          <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm space-y-4">
            <h2 className="font-serif text-xl font-bold text-emerald-950">Archived Timetables</h2>
            <div className="divide-y divide-emerald-900/10">
              {archivedList.map((t) => (
                <div key={t.id} className="py-3.5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-emerald-950">{t.title}</p>
                    <p className="text-xs text-emerald-900/60">
                      {getMonthName(t.month)} {t.year} • {formatBytes(t.fileSize)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={t.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-900/15 px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-50"
                    >
                      <Eye className="h-3.5 w-3.5" /> View
                    </a>
                    <button
                      type="button"
                      onClick={() => handleRestoreOrPublish(t.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Restore to Homepage
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePermanentDelete(t)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-emerald-900/15" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-[#f4f6f4] px-4 text-xs font-semibold uppercase tracking-widest text-emerald-900/50">
            Jama&apos;ah Timings
          </span>
        </div>
      </div>

      {/* ===== SECTION 2: PRAYER TIMINGS TABLE ===== */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-emerald-950">Prayer Timings</h2>
            <p className="text-sm text-emerald-900/70 mt-1">
              Control all Daily, Jumu&apos;ah, Special, and Ramadan Taraweeh timings directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handlePrefillAlAdhan}
              disabled={fetchingApi}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-900/20 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-50 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${fetchingApi ? "animate-spin" : ""}`} />
              Prefill Adhan from AlAdhan
            </button>
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-900/20 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
            >
              <Plus className="h-4 w-4" /> Add Row
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-emerald-900/10 bg-white shadow-sm">
          {loading ? (
            <p className="p-6 text-sm text-emerald-900/60">Loading prayer timings...</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-emerald-50 text-xs uppercase text-emerald-900/70">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Adhan / Khutbah</th>
                  <th className="px-4 py-3">Iqamah</th>
                  <th className="px-4 py-3">Notes</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-900/10">
                {timings.map((row, idx) => (
                  <tr key={row.id || idx}>
                    <td className="p-3">
                      <input
                        type="text"
                        value={row.name}
                        onChange={(e) => updateRow(idx, "name", e.target.value)}
                        className="w-full rounded-lg border border-emerald-900/15 px-2.5 py-1.5 text-sm font-medium"
                      />
                    </td>
                    <td className="p-3">
                      <select
                        value={row.category}
                        onChange={(e) => updateRow(idx, "category", e.target.value)}
                        className="rounded-lg border border-emerald-900/15 px-2.5 py-1.5 text-sm bg-white"
                      >
                        <option value="DAILY">DAILY</option>
                        <option value="JUMUAH">JUMUAH</option>
                        <option value="RAMADAN">RAMADAN</option>
                        <option value="SPECIAL">SPECIAL</option>
                      </select>
                    </td>
                    <td className="p-3">
                      <input
                        type="text"
                        value={row.adhanTime}
                        onChange={(e) => updateRow(idx, "adhanTime", e.target.value)}
                        placeholder="05:30 AM"
                        className="w-32 rounded-lg border border-emerald-900/15 px-2.5 py-1.5 text-sm"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="text"
                        value={row.iqamahTime}
                        onChange={(e) => updateRow(idx, "iqamahTime", e.target.value)}
                        placeholder="05:50 AM"
                        className="w-32 rounded-lg border border-emerald-900/15 px-2.5 py-1.5 text-sm font-semibold"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="text"
                        value={row.notes}
                        onChange={(e) => updateRow(idx, "notes", e.target.value)}
                        placeholder="Optional note"
                        className="w-full rounded-lg border border-emerald-900/15 px-2.5 py-1.5 text-sm"
                      />
                    </td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() => deleteRow(idx)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        aria-label="Delete row"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleEditSave}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <h3 className="font-serif text-xl font-bold text-emerald-950">Edit or Replace Flyer</h3>
            <div>
              <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                Title
              </label>
              <input
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                  Month
                </label>
                <select
                  value={editMonth}
                  onChange={(e) => setEditMonth(Number(e.target.value))}
                  className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm bg-white"
                >
                  {MONTHS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                  Year
                </label>
                <input
                  type="number"
                  value={editYear}
                  onChange={(e) => setEditYear(Number(e.target.value))}
                  className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                Replace Flyer File (Optional)
              </label>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(e) => setEditFile(e.target.files?.[0] || null)}
                className="text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-emerald-900/15 px-4 py-2 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-900 px-5 py-2 text-sm font-semibold text-white"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
