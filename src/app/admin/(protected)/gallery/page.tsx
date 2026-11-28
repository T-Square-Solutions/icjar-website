"use client";

import { useEffect, useState } from "react";
import { Upload, Trash2, CheckCircle2 } from "lucide-react";

interface GalleryItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  caption: string;
}

export default function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [notice, setNotice] = useState("");

  async function load() {
    const res = await fetch("/api/gallery");
    if (res.ok) setItems(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("allowPdf", "false");
    const up = await fetch("/api/upload", { method: "POST", body: fd });
    if (!up.ok) return;
    const uploaded = await up.json();

    const res = await fetch("/api/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, caption, imageUrl: uploaded.fileUrl }),
    });
    if (res.ok) {
      setTitle("");
      setCaption("");
      setFile(null);
      setNotice("Photo added to Community Highlights!");
      load();
    }
  }

  async function remove(id: string) {
    if (!confirm("Remove this photo?")) return;
    await fetch(`/api/gallery?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-emerald-950">Community Gallery</h1>
        <p className="text-sm text-emerald-900/70 mt-1">
          Upload community photos, Eid highlights, and youth activities.
        </p>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      <form
        onSubmit={handleUpload}
        className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm grid gap-4 sm:grid-cols-3"
      >
        <input
          type="text"
          required
          placeholder="Photo Title *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Caption (Optional)"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          className="rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
        />
        <input
          type="file"
          required
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="text-xs self-center"
        />
        <button
          type="submit"
          className="sm:col-span-3 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <Upload className="h-4 w-4" /> Upload Photo
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm"
          >
            <img src={item.imageUrl} alt={item.title} className="h-44 w-full object-cover" />
            <div className="p-4 flex items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-emerald-950 text-sm">{item.title}</p>
                {item.caption && <p className="text-xs text-emerald-900/60">{item.caption}</p>}
              </div>
              <button
                type="button"
                onClick={() => remove(item.id)}
                className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

