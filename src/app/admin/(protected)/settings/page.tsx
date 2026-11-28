"use client";

import { useEffect, useState } from "react";
import { Save, Download, CheckCircle2 } from "lucide-react";
import { ALADHAN_METHODS } from "@/lib/constants";

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    centreName: "",
    shortName: "",
    tagline: "",
    logoUrl: "",
    heroImageUrl: "",
    heroVideoUrl: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    phone: "",
    email: "",
    googleMapsUrl: "",
    googleMapsEmbedUrl: "",
    timezone: "America/Chicago",
    facebookUrl: "",
    instagramUrl: "",
    youtubeUrl: "",
    aboutSummary: "",
    missionStatement: "",
    visionStatement: "",
    donationEnabled: true,
    primaryDonateUrl: "/donations",
    aladhanCity: "Jonesboro",
    aladhanCountry: "US",
    aladhanMethod: 2,
    copyrightText: "",
    isSetupComplete: true,
  });
  const [saving, setSaving] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState<"image" | "video" | null>(null);
  const [notice, setNotice] = useState("");
  const [errorNotice, setErrorNotice] = useState("");

  useEffect(() => {
    fetch("/api/setup")
      .then((r) => r.json())
      .then((data) => {
        if (data)
          setForm((prev) => ({
            ...prev,
            ...data,
            logoUrl: data.logoUrl || "",
            heroImageUrl: data.heroImageUrl || "",
            heroVideoUrl: data.heroVideoUrl || "",
          }));
      });
  }, []);

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("allowPdf", "false");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (res.ok) {
      const data = await res.json();
      setForm((prev) => ({ ...prev, logoUrl: data.fileUrl }));
    }
  }

  async function handleHeroMediaUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    kind: "image" | "video"
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(kind);
    setErrorNotice("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("allowPdf", "false");
      fd.append("allowVideo", kind === "video" ? "true" : "false");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      if (kind === "image") {
        setForm((prev) => ({ ...prev, heroImageUrl: data.fileUrl }));
      } else {
        setForm((prev) => ({ ...prev, heroVideoUrl: data.fileUrl }));
      }
      setNotice(
        `Hero ${kind} uploaded. Click "Save & Complete Setup" below to publish it to the homepage.`
      );
    } catch (err) {
      setErrorNotice(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingMedia(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice("");
    const res = await fetch("/api/setup", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, isSetupComplete: true }),
    });
    if (res.ok) {
      setNotice("Website settings saved and initial setup marked complete!");
    }
    setSaving(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-emerald-950">
            Website Settings &amp; Initial Setup
          </h1>
          <p className="text-sm text-emerald-900/70 mt-1">
            Configure your centre&apos;s identity, logo, address, social links, prayer API preferences, and backups.
          </p>
        </div>
        <a
          href="/api/backup"
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-900/20 bg-white px-4 py-2.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-50"
        >
          <Download className="h-4 w-4" /> Download JSON Backup
        </a>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}
      {errorNotice && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {errorNotice}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm space-y-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
              Islamic Centre Name *
            </label>
            <input
              type="text"
              required
              value={form.centreName}
              onChange={(e) => setForm({ ...form, centreName: e.target.value })}
              className="w-full rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
              Short Name / Acronym
            </label>
            <input
              type="text"
              value={form.shortName}
              onChange={(e) => setForm({ ...form, shortName: e.target.value })}
              className="w-full rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
              Tagline / Welcome Intro
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
              Masjid Logo (JPG/PNG/WEBP)
            </label>
            <div className="flex items-center gap-4">
              {form.logoUrl && (
                <img
                  src={form.logoUrl}
                  alt="Logo"
                  className="h-12 w-12 rounded-xl border object-contain p-1"
                />
              )}
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="text-xs" />
            </div>
          </div>

          <div className="sm:col-span-2 border-t border-emerald-900/10 pt-5 space-y-4">
            <div>
              <h2 className="font-serif text-lg font-bold text-emerald-950">
                Homepage Full-Screen Hero Background (Image &amp; Video)
              </h2>
              <p className="text-xs text-emerald-900/70">
                Upload a full-screen background video (MP4/WEBM, max 50 MB) or image (JPG/PNG/WEBP). If a video is set, it plays muted in the background; otherwise the hero cycles cleanly through your Masjid photos.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-900/15 bg-emerald-50/40 p-4 space-y-2.5">
                <label className="block text-xs font-semibold uppercase text-emerald-900/70">
                  Hero Background Image (Optional)
                </label>
                {form.heroImageUrl && (
                  <img
                    src={form.heroImageUrl}
                    alt="Hero background preview"
                    className="h-28 w-full rounded-lg object-cover border border-emerald-900/10"
                  />
                )}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={(e) => handleHeroMediaUpload(e, "image")}
                  disabled={uploadingMedia !== null}
                  className="text-xs block w-full"
                />
                {uploadingMedia === "image" && (
                  <p className="text-xs text-emerald-700">Uploading image...</p>
                )}
                <input
                  type="text"
                  placeholder="Or paste image URL (leave blank for Masjid slideshow)"
                  value={form.heroImageUrl}
                  onChange={(e) => setForm({ ...form, heroImageUrl: e.target.value })}
                  className="w-full rounded-lg border border-emerald-900/15 bg-white px-2.5 py-1.5 text-xs"
                />
                {form.heroImageUrl && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, heroImageUrl: "" })}
                    className="text-xs font-semibold text-red-700 hover:underline"
                  >
                    Clear Custom Image (Use Default Masjid Photos)
                  </button>
                )}
              </div>

              <div className="rounded-xl border border-emerald-900/15 bg-emerald-50/40 p-4 space-y-2.5">
                <label className="block text-xs font-semibold uppercase text-emerald-900/70">
                  Hero Background Video (MP4 / WEBM)
                </label>
                {form.heroVideoUrl && (
                  <video
                    src={form.heroVideoUrl}
                    muted
                    loop
                    autoPlay
                    playsInline
                    className="h-28 w-full rounded-lg object-cover border border-emerald-900/10 bg-black"
                  />
                )}
                <input
                  type="file"
                  accept=".mp4,.webm,video/mp4,video/webm"
                  onChange={(e) => handleHeroMediaUpload(e, "video")}
                  disabled={uploadingMedia !== null}
                  className="text-xs block w-full"
                />
                {uploadingMedia === "video" && (
                  <p className="text-xs text-emerald-700">Uploading video...</p>
                )}
                <input
                  type="text"
                  placeholder="Or paste MP4/WEBM video URL"
                  value={form.heroVideoUrl}
                  onChange={(e) => setForm({ ...form, heroVideoUrl: e.target.value })}
                  className="w-full rounded-lg border border-emerald-900/15 bg-white px-2.5 py-1.5 text-xs"
                />
                {form.heroVideoUrl && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, heroVideoUrl: "" })}
                    className="text-xs font-semibold text-red-700 hover:underline"
                  >
                    Remove Hero Video
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-emerald-900/10 pt-5 grid gap-4 sm:grid-cols-3">
          <input
            placeholder="Street Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="sm:col-span-3 rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
          />
          <input
            placeholder="City"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
          />
          <input
            placeholder="State"
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
            className="rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
          />
          <input
            placeholder="ZIP Code"
            value={form.zip}
            onChange={(e) => setForm({ ...form, zip: e.target.value })}
            className="rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
          />
          <input
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
          />
          <input
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
          />
          <input
            placeholder="Timezone (e.g. America/Chicago)"
            value={form.timezone}
            onChange={(e) => setForm({ ...form, timezone: e.target.value })}
            className="rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
          />
          <input
            placeholder="Google Maps Link"
            value={form.googleMapsUrl}
            onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
            className="sm:col-span-3 rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
          />
        </div>

        <div className="border-t border-emerald-900/10 pt-5 grid gap-4 sm:grid-cols-3">
          <input
            placeholder="Facebook URL"
            value={form.facebookUrl}
            onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
            className="rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
          />
          <input
            placeholder="Instagram URL"
            value={form.instagramUrl}
            onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
            className="rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
          />
          <input
            placeholder="YouTube URL"
            value={form.youtubeUrl}
            onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
            className="rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
          />
        </div>

        <div className="border-t border-emerald-900/10 pt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
              AlAdhan Prefill City
            </label>
            <input
              value={form.aladhanCity}
              onChange={(e) => setForm({ ...form, aladhanCity: e.target.value })}
              className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
              Country Code
            </label>
            <input
              value={form.aladhanCountry}
              onChange={(e) => setForm({ ...form, aladhanCountry: e.target.value })}
              className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
              Calculation Method
            </label>
            <select
              value={form.aladhanMethod}
              onChange={(e) => setForm({ ...form, aladhanMethod: Number(e.target.value) })}
              className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm bg-white"
            >
              {ALADHAN_METHODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="border-t border-emerald-900/10 pt-5 flex flex-wrap items-center justify-between gap-4">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={form.donationEnabled}
              onChange={(e) => setForm({ ...form, donationEnabled: e.target.checked })}
            />
            Show Donate button in header &amp; homepage
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save & Complete Setup"}
          </button>
        </div>
      </form>
    </div>
  );
}

