"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Pin, Archive, CheckCircle2 } from "lucide-react";
import { formatShortDate } from "@/lib/constants";

interface Announcement {
  id: string;
  title: string;
  content: string;
  category: string;
  priority: string;
  isPinned: boolean;
  imageUrl: string | null;
  publishAt: string;
  expiresAt: string | null;
  status: string;
}

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("GENERAL");
  const [priority, setPriority] = useState("NORMAL");
  const [isPinned, setIsPinned] = useState(false);
  const [expiresAt, setExpiresAt] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    const res = await fetch("/api/announcements?all=1");
    if (res.ok) setItems(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (res.ok) {
      const data = await res.json();
      setImageUrl(data.fileUrl);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      title,
      content,
      category,
      priority,
      isPinned,
      imageUrl: imageUrl || null,
      expiresAt: expiresAt || null,
      status: "PUBLISHED",
    };

    const res = editingId
      ? await fetch(`/api/announcements/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/announcements", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

    if (res.ok) {
      setShowForm(false);
      setEditingId(null);
      setTitle("");
      setContent("");
      setImageUrl("");
      setExpiresAt("");
      setNotice("Announcement saved!");
      load();
    }
  }

  async function toggleStatus(item: Announcement, status: string) {
    await fetch(`/api/announcements/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this announcement permanently?")) return;
    await fetch(`/api/announcements/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-emerald-950">Announcements</h1>
          <p className="text-sm text-emerald-900/70 mt-1">
            Publish urgent notices, prayer changes, and community updates.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setTitle("");
            setContent("");
            setShowForm((v) => !v);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" /> New Announcement
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-emerald-900/15 bg-white p-6 shadow-sm space-y-4"
        >
          <input
            type="text"
            required
            placeholder="Announcement Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-emerald-900/15 px-4 py-2.5 text-sm font-medium"
          />
          <textarea
            rows={4}
            required
            placeholder="Announcement details *"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-xl border border-emerald-900/15 px-4 py-2.5 text-sm"
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-emerald-900/15 px-3 py-2 text-sm bg-white"
            >
              <option value="GENERAL">General</option>
              <option value="RAMADAN">Ramadan</option>
              <option value="EID">Eid</option>
              <option value="PRAYER_CHANGE">Prayer Schedule Change</option>
              <option value="URGENT">Urgent Notice</option>
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="rounded-xl border border-emerald-900/15 px-3 py-2 text-sm bg-white"
            >
              <option value="NORMAL">Normal Priority</option>
              <option value="HIGH">High Priority</option>
              <option value="URGENT">Urgent</option>
            </select>
            <input
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
              title="Optional expiry date"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
              />
              Pin to top of Homepage
            </label>
            <input type="file" accept="image/*" onChange={handleImageUpload} className="text-xs" />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-emerald-900 px-6 py-2.5 text-sm font-semibold text-white"
          >
            {editingId ? "Update Announcement" : "Publish Announcement"}
          </button>
        </form>
      )}

      <div className="grid gap-4">
        {items.map((a) => (
          <div
            key={a.id}
            className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm flex flex-wrap items-start justify-between gap-4"
          >
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-emerald-900/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900">
                  {a.category}
                </span>
                <span className="text-xs text-emerald-900/60">{a.status}</span>
                {a.isPinned && <Pin className="h-3.5 w-3.5 text-[#c59b38]" />}
                <span className="text-xs text-emerald-900/60">{formatShortDate(a.publishAt)}</span>
              </div>
              <h3 className="mt-2 font-serif text-lg font-bold text-emerald-950">{a.title}</h3>
              <p className="mt-1 text-sm text-emerald-900/80 line-clamp-2">{a.content}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingId(a.id);
                  setTitle(a.title);
                  setContent(a.content);
                  setCategory(a.category);
                  setPriority(a.priority);
                  setIsPinned(a.isPinned);
                  setImageUrl(a.imageUrl || "");
                  setExpiresAt(a.expiresAt ? a.expiresAt.slice(0, 10) : "");
                  setShowForm(true);
                }}
                className="rounded-lg border border-emerald-900/15 px-3 py-1.5 text-xs font-semibold"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() =>
                  toggleStatus(a, a.status === "ARCHIVED" ? "PUBLISHED" : "ARCHIVED")
                }
                className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900"
              >
                <Archive className="h-3.5 w-3.5" />
                {a.status === "ARCHIVED" ? "Publish" : "Archive"}
              </button>
              <button
                type="button"
                onClick={() => remove(a.id)}
                className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

