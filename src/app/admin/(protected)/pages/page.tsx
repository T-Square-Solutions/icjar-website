"use client";

import { useEffect, useState } from "react";
import { Save, Plus, Trash2, CheckCircle2 } from "lucide-react";

interface PageItem {
  slug: string;
  title: string;
  subtitle: string;
  content: string;
}

interface ServiceItem {
  id: string;
  title: string;
  description: string;
  scheduleInfo: string;
  contactInfo: string;
}

export default function AdminPagesServicesPage() {
  const [pages, setPages] = useState<PageItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [svcTitle, setSvcTitle] = useState("");
  const [svcDesc, setSvcDesc] = useState("");
  const [svcSchedule, setSvcSchedule] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    const [pRes, sRes] = await Promise.all([fetch("/api/pages"), fetch("/api/services?all=1")]);
    if (pRes.ok) setPages(await pRes.json());
    if (sRes.ok) setServices(await sRes.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function savePage(p: PageItem) {
    const res = await fetch("/api/pages", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(p),
    });
    if (res.ok) setNotice(`Updated "${p.title}" page!`);
  }

  async function addService(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: svcTitle, description: svcDesc, scheduleInfo: svcSchedule }),
    });
    if (res.ok) {
      setSvcTitle("");
      setSvcDesc("");
      setSvcSchedule("");
      setNotice("Service added!");
      load();
    }
  }

  async function deleteService(id: string) {
    if (!confirm("Delete this service?")) return;
    await fetch(`/api/services?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-emerald-950">Pages &amp; Services</h1>
        <p className="text-sm text-emerald-900/70 mt-1">
          Edit website page content and manage community service cards.
        </p>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      <div className="space-y-4">
        <h2 className="font-serif text-xl font-bold text-emerald-950">Website Pages</h2>
        {pages.map((p, idx) => (
          <div
            key={p.slug}
            className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm space-y-3"
          >
            <p className="text-xs font-semibold uppercase text-emerald-700">/{p.slug}</p>
            <input
              type="text"
              value={p.title}
              onChange={(e) =>
                setPages(pages.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))
              }
              className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm font-semibold"
            />
            <input
              type="text"
              value={p.subtitle}
              onChange={(e) =>
                setPages(pages.map((x, i) => (i === idx ? { ...x, subtitle: e.target.value } : x)))
              }
              placeholder="Subtitle"
              className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
            />
            <textarea
              rows={3}
              value={p.content}
              onChange={(e) =>
                setPages(pages.map((x, i) => (i === idx ? { ...x, content: e.target.value } : x)))
              }
              className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => savePage(p)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-900 px-4 py-2 text-xs font-semibold text-white"
            >
              <Save className="h-3.5 w-3.5" /> Save Page
            </button>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <h2 className="font-serif text-xl font-bold text-emerald-950">Community Services</h2>
        <form
          onSubmit={addService}
          className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm grid gap-3 sm:grid-cols-3"
        >
          <input
            type="text"
            required
            placeholder="Service Title *"
            value={svcTitle}
            onChange={(e) => setSvcTitle(e.target.value)}
            className="rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Schedule Info"
            value={svcSchedule}
            onChange={(e) => setSvcSchedule(e.target.value)}
            className="rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-900 px-4 py-2 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" /> Add Service
          </button>
          <textarea
            rows={2}
            required
            placeholder="Description *"
            value={svcDesc}
            onChange={(e) => setSvcDesc(e.target.value)}
            className="sm:col-span-3 rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
          />
        </form>

        <div className="grid gap-3 sm:grid-cols-2">
          {services.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm flex items-start justify-between gap-3"
            >
              <div>
                <h3 className="font-bold text-emerald-950">{s.title}</h3>
                <p className="text-xs text-emerald-900/75 mt-1">{s.description}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteService(s.id)}
                className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

