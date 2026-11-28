"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, CheckCircle2 } from "lucide-react";
import { formatDate } from "@/lib/constants";

interface EventItem {
  id: string;
  title: string;
  description: string;
  category: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  venue: string;
  googleMapsUrl: string;
  imageUrl: string | null;
  registrationUrl: string;
  status: string;
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Community");
  const [eventDate, setEventDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [venue, setVenue] = useState("");
  const [googleMapsUrl, setGoogleMapsUrl] = useState("");
  const [registrationUrl, setRegistrationUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    const res = await fetch("/api/events?all=1");
    if (res.ok) setEvents(await res.json());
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
      description,
      category,
      eventDate,
      startTime,
      endTime,
      venue,
      googleMapsUrl,
      registrationUrl,
      imageUrl: imageUrl || null,
      status: "PUBLISHED",
    };

    const res = editingId
      ? await fetch(`/api/events/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

    if (res.ok) {
      setShowForm(false);
      setEditingId(null);
      setTitle("");
      setDescription("");
      setNotice("Event saved!");
      load();
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this event?")) return;
    await fetch(`/api/events/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-emerald-950">Events &amp; Activities</h1>
          <p className="text-sm text-emerald-900/70 mt-1">
            Upcoming and past events are automatically organized on the public website.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setShowForm((v) => !v);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" /> Create Event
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
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Event Title *"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Category (e.g. Youth, Education, Community)"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
            />
          </div>
          <textarea
            rows={3}
            required
            placeholder="Event Description *"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <input
              type="date"
              required
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Start Time (e.g. 06:30 PM)"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="End Time (Optional)"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <input
              type="text"
              placeholder="Venue"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
            />
            <input
              type="url"
              placeholder="Google Maps URL"
              value={googleMapsUrl}
              onChange={(e) => setGoogleMapsUrl(e.target.value)}
              className="rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
            />
            <input
              type="url"
              placeholder="Registration URL (Optional)"
              value={registrationUrl}
              onChange={(e) => setRegistrationUrl(e.target.value)}
              className="rounded-xl border border-emerald-900/15 px-3 py-2.5 text-sm"
            />
          </div>
          <div className="flex items-center justify-between">
            <input type="file" accept="image/*" onChange={handleImageUpload} className="text-xs" />
            <button
              type="submit"
              className="rounded-xl bg-emerald-900 px-6 py-2.5 text-sm font-semibold text-white"
            >
              {editingId ? "Save Event" : "Publish Event"}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4">
        {events.map((ev) => (
          <div
            key={ev.id}
            className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm flex flex-wrap items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-semibold text-emerald-700">
                {formatDate(ev.eventDate)} {ev.startTime ? `• ${ev.startTime}` : ""}
              </p>
              <h3 className="mt-1 font-serif text-lg font-bold text-emerald-950">{ev.title}</h3>
              <p className="text-xs text-emerald-900/65">{ev.venue}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingId(ev.id);
                  setTitle(ev.title);
                  setDescription(ev.description);
                  setCategory(ev.category);
                  setEventDate(ev.eventDate.slice(0, 10));
                  setStartTime(ev.startTime);
                  setEndTime(ev.endTime);
                  setVenue(ev.venue);
                  setGoogleMapsUrl(ev.googleMapsUrl);
                  setRegistrationUrl(ev.registrationUrl);
                  setImageUrl(ev.imageUrl || "");
                  setShowForm(true);
                }}
                className="rounded-lg border border-emerald-900/15 px-3 py-1.5 text-xs font-semibold"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => remove(ev.id)}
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

